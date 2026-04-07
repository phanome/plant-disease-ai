import os
import tensorflow as tf
from PIL import Image
import numpy as np
from main import model

img = Image.open("/Users/anurag/Desktop/plant-disease-ai/plant-disease-ai/src/assets/hero.png").convert("RGB")
img = img.resize((224, 224))
img_array = np.array(img) / 255.0

print("Trying prediction...")
img_batch = np.expand_dims(img_array, axis=0)
try:
    prediction = model.predict(img_batch)
    print("Prediction succeeded:", prediction)
except Exception as e:
    import traceback
    traceback.print_exc()
