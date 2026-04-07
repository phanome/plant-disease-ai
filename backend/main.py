import io
import os
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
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

app = FastAPI(title="Plant Disease Prediction API")

# Configure CORS so the Vite React frontend can communicate with the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for development; restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@tf.keras.utils.register_keras_serializable()
class TransformerBlock(tf.keras.layers.Layer):
    def __init__(self, num_heads=4, ff_dim=512, **kwargs):
        super(TransformerBlock, self).__init__(**kwargs)
        self.num_heads = num_heads
        self.ff_dim = ff_dim

    def build(self, input_shape):
        self.attention = MultiHeadAttention(key_dim=input_shape[-1] // self.num_heads, num_heads=self.num_heads)
        self.ff_dense1 = Dense(self.ff_dim, activation='relu')
        self.ff_dense2 = Dense(input_shape[-1])
        self.layernorm1 = LayerNormalization(epsilon=1e-6)
        self.layernorm2 = LayerNormalization(epsilon=1e-6)
        self.reshape1 = Reshape((input_shape[1] * input_shape[2], input_shape[3]))
        self.reshape2 = Reshape((input_shape[1], input_shape[2], input_shape[3]))

    def call(self, inputs):
        x = self.reshape1(inputs)
        attn_output = self.attention(x, x)
        x = Add()([x, attn_output])
        x = self.layernorm1(x)
        ff_output = self.ff_dense1(x)
        ff_output = self.ff_dense2(ff_output)
        x = Add()([x, ff_output])
        x = self.layernorm2(x)
        x = self.reshape2(x)
        return x

    def get_config(self):
        config = super(TransformerBlock, self).get_config()
        config.update({
            'num_heads': self.num_heads,
            'ff_dim': self.ff_dim,
        })
        return config

    @classmethod
    def from_config(cls, config):
        return cls(**config)

# Load the trained model
MODEL_PATH = os.path.expanduser("~/Desktop/final_trained_model.h5")
try:
    model = tf.keras.models.load_model(MODEL_PATH, custom_objects={'TransformerBlock': TransformerBlock})
    print("Model loaded successfully.")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

# Define the classes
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
    "Tulsi_Yellow_Spot"
]

@app.get("/")
def read_root():
    return {"message": "Welcome to the Plant Disease Validation API"}

@app.post("/predict")
async def predict_disease(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File provided is not an image.")

    if model is None:
        raise HTTPException(status_code=500, detail="Machine learning model is not loaded on the server.")

    try:
        # Read the image data
        image_data = await file.read()
        image = Image.open(io.BytesIO(image_data)).convert('RGB')
        
        # Preprocessing: resize to 224x224 and scale to [0,1]
        image = image.resize((224, 224))
        img_array = np.array(image) / 255.0
        
        # Inference
        img_batch = np.expand_dims(img_array, axis=0)
        prediction = model.predict(img_batch)
        
        class_idx = np.argmax(prediction[0])
        confidence = float(np.max(prediction[0]))
        class_name = CLASSES[class_idx]
        
        return {
            "prediction": class_name,
            "confidence": confidence,
            "message": "Prediction successful"
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
