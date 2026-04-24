import io
import os
import base64
from fastapi import FastAPI, File, UploadFile, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from PIL import Image
import numpy as np
import tensorflow as tf
from tensorflow.keras.layers import (
    MultiHeadAttention,
    Dense,
    LayerNormalization,
    Reshape,
    Add
)
from dotenv import load_dotenv
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

# ── Load environment variables ─────────────────────────────────────────────────
load_dotenv()

MODEL_PATH           = os.getenv("MODEL_PATH", os.path.expanduser("~/Desktop/final_trained_model.h5"))
CONFIDENCE_THRESHOLD = float(os.getenv("CONFIDENCE_THRESHOLD", "0.60"))
MAX_UPLOAD_BYTES     = int(os.getenv("MAX_UPLOAD_MB", "10")) * 1024 * 1024
RATE_LIMIT           = os.getenv("RATE_LIMIT", "10/minute")
ALLOWED_ORIGINS      = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")]

# ── Rate limiter setup ────────────────────────────────────────────────────────
limiter = Limiter(key_func=get_remote_address, default_limits=[])

# ── App setup ─────────────────────────────────────────────────────────────────
app = FastAPI(title="Plant Disease Prediction API")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,   # driven by ALLOWED_ORIGINS in .env
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


# ── Custom model layer ────────────────────────────────────────────────────────
@tf.keras.utils.register_keras_serializable()
class TransformerBlock(tf.keras.layers.Layer):
    def __init__(self, num_heads=4, ff_dim=512, **kwargs):
        super(TransformerBlock, self).__init__(**kwargs)
        self.num_heads = num_heads
        self.ff_dim = ff_dim

    def build(self, input_shape):
        self.attention  = MultiHeadAttention(key_dim=input_shape[-1] // self.num_heads, num_heads=self.num_heads)
        self.ff_dense1  = Dense(self.ff_dim, activation='relu')
        self.ff_dense2  = Dense(input_shape[-1])
        self.layernorm1 = LayerNormalization(epsilon=1e-6)
        self.layernorm2 = LayerNormalization(epsilon=1e-6)
        self.reshape1   = Reshape((input_shape[1] * input_shape[2], input_shape[3]))
        self.reshape2   = Reshape((input_shape[1], input_shape[2], input_shape[3]))

    def call(self, inputs):
        x           = self.reshape1(inputs)
        attn_output = self.attention(x, x)
        x           = Add()([x, attn_output])
        x           = self.layernorm1(x)
        ff_output   = self.ff_dense1(x)
        ff_output   = self.ff_dense2(ff_output)
        x           = Add()([x, ff_output])
        x           = self.layernorm2(x)
        x           = self.reshape2(x)
        return x

    def get_config(self):
        config = super(TransformerBlock, self).get_config()
        config.update({'num_heads': self.num_heads, 'ff_dim': self.ff_dim})
        return config

    @classmethod
    def from_config(cls, config):
        return cls(**config)


# ── Load model ────────────────────────────────────────────────────────────────
try:
    model = tf.keras.models.load_model(
        MODEL_PATH,
        custom_objects={'TransformerBlock': TransformerBlock}
    )
    print(f"✅ Model loaded from: {MODEL_PATH}")
except Exception as e:
    print(f"❌ Error loading model: {e}")
    model = None

# ── Disease classes ───────────────────────────────────────────────────────────
CLASSES = [
    "Kalanchoe_Healthy",
    "Kalanchoe_Web_Blight",
    "Kalanchoe_Yellow",
    "Kalanchoe_Yellow_Blight",
    "Neem_Healthy",
    "Neem_Spot",
    "Neem_Web_Blight",
    "Neem_Yellow",
    "Tulsi_Downy_Mildew",
    "Tulsi_Healthy",
    "Tulsi_Web_Blight",
    "Tulsi_Yellow_Spot",
]


# ── Grad-CAM helpers ──────────────────────────────────────────────────────────
def _apply_jet_colormap(gray: np.ndarray) -> np.ndarray:
    """
    Map a 2-D float array in [0, 1] to an RGB jet heatmap (H, W, 3) uint8.
    Pure numpy — no matplotlib dependency required.
    """
    r = np.clip(1.5 - np.abs(gray * 4.0 - 3.0), 0.0, 1.0)
    g = np.clip(1.5 - np.abs(gray * 4.0 - 2.0), 0.0, 1.0)
    b = np.clip(1.5 - np.abs(gray * 4.0 - 1.0), 0.0, 1.0)
    return (np.stack([r, g, b], axis=-1) * 255).astype(np.uint8)


def compute_gradcam(model: tf.keras.Model, img_array: np.ndarray, class_idx: int) -> np.ndarray | None:
    """
    Compute a Grad-CAM heatmap for `class_idx` given a pre-processed image
    batch `img_array` of shape (1, H, W, 3).

    Returns a float32 numpy array of shape (H, W) normalised to [0, 1],
    or None if no Conv2D layer is found in the model.
    """
    # Find the last Conv2D layer
    last_conv_layer = None
    for layer in reversed(model.layers):
        if isinstance(layer, tf.keras.layers.Conv2D):
            last_conv_layer = layer
            break

    if last_conv_layer is None:
        print("⚠️  No Conv2D layer found — Grad-CAM unavailable.")
        return None

    # Sub-model that outputs (conv_activations, final_logits)
    grad_model = tf.keras.models.Model(
        inputs=model.inputs,
        outputs=[last_conv_layer.output, model.output]
    )

    with tf.GradientTape() as tape:
        inputs_tensor          = tf.cast(img_array, tf.float32)
        conv_outputs, preds    = grad_model(inputs_tensor)
        class_score            = preds[:, class_idx]

    # Gradients of the class score w.r.t. conv feature maps
    grads        = tape.gradient(class_score, conv_outputs)        # (1, h, w, c)
    pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))           # (c,)

    # Weight feature maps by their averaged gradient
    conv_outputs = conv_outputs[0]                                  # (h, w, c)
    heatmap      = tf.reduce_sum(conv_outputs * pooled_grads, axis=-1)  # (h, w)
    heatmap      = tf.nn.relu(heatmap).numpy()

    # Normalise to [0, 1]
    max_val = heatmap.max()
    if max_val > 0:
        heatmap /= max_val

    return heatmap.astype(np.float32)


def gradcam_to_base64(heatmap: np.ndarray, original_pil: Image.Image, alpha: float = 0.45) -> str:
    """
    Resize `heatmap` to match `original_pil`, apply jet colourmap, blend
    with the original image, and return as a base64-encoded PNG data-URI.
    """
    h, w = original_pil.size[1], original_pil.size[0]

    # Upsample heatmap
    heatmap_pil      = Image.fromarray(heatmap).resize((w, h), Image.BILINEAR)
    heatmap_resized  = np.array(heatmap_pil)                   # (H, W) float32

    # Apply jet colourmap
    jet_rgb          = _apply_jet_colormap(heatmap_resized)    # (H, W, 3) uint8
    jet_pil          = Image.fromarray(jet_rgb)

    # Alpha-blend with the original image
    original_arr     = np.array(original_pil.convert("RGB")).astype(np.float32)
    jet_arr          = np.array(jet_pil).astype(np.float32)
    blended_arr      = np.clip(original_arr * (1 - alpha) + jet_arr * alpha, 0, 255).astype(np.uint8)
    blended_pil      = Image.fromarray(blended_arr)

    # Encode as base64 PNG data-URI
    buf = io.BytesIO()
    blended_pil.save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
    return f"data:image/png;base64,{b64}"


# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/")
def read_root():
    return {"message": "Welcome to the Plant Disease Prediction API"}


@app.post("/predict")
@limiter.limit(RATE_LIMIT)
async def predict_disease(request: Request, file: UploadFile = File(...)):
    # ── Validate MIME type ────────────────────────────────────────────────────
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File provided is not an image.")

    # ── Validate file size (read into memory once, then reuse) ────────────────
    image_data = await file.read()
    if len(image_data) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum allowed size is {MAX_UPLOAD_BYTES // (1024*1024)} MB."
        )

    if model is None:
        raise HTTPException(status_code=500, detail="Machine learning model is not loaded on the server.")

    try:
        # Pre-process (image_data already read above for size check)
        image      = Image.open(io.BytesIO(image_data)).convert("RGB")
        image_224  = image.resize((224, 224))
        img_array  = np.array(image_224) / 255.0
        img_batch  = np.expand_dims(img_array, axis=0)   # (1, 224, 224, 3)

        # Inference
        prediction = model.predict(img_batch)
        class_idx  = int(np.argmax(prediction[0]))
        confidence = float(np.max(prediction[0]))

        # ── Out-of-scope guard ─────────────────────────────────────────────
        if confidence < CONFIDENCE_THRESHOLD:
            return {
                "is_out_of_scope": True,
                "confidence":      round(confidence * 100, 1),
                "message":         (
                    f"The model is only {round(confidence * 100, 1)}% confident — "
                    "this image does not appear to be a recognised plant leaf from "
                    "the supported species (Kalanchoe, Neem, Tulsi)."
                ),
                "prediction":      None,
                "gradcam_heatmap": None,
            }

        class_name = CLASSES[class_idx]

        # ── Grad-CAM ───────────────────────────────────────────────────────
        gradcam_b64 = None
        try:
            heatmap = compute_gradcam(model, img_batch, class_idx)
            if heatmap is not None:
                gradcam_b64 = gradcam_to_base64(heatmap, image_224)
        except Exception as cam_err:
            print(f"⚠️  Grad-CAM failed (non-fatal): {cam_err}")

        return {
            "is_out_of_scope": False,
            "prediction":      class_name,
            "confidence":      round(confidence * 100, 1),
            "message":         "Prediction successful",
            "gradcam_heatmap": gradcam_b64,
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
