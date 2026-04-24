import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score

# =========================
# 1. Load Dataset
# =========================
df = pd.read_csv("Dataset/solar_power_dataset.csv")

print("✅ Dataset Loaded")
print(df.head())

# =========================
# 2. Feature Selection
# =========================
# Using relevant features from your dataset
X = df[["temperature", "solar_irradiance", "total_yield"]]

# =========================
# 3. Create Fault Label (REALISTIC LOGIC)
# =========================
def create_label(row):
    # Fault condition:
    # High temperature + good sunlight BUT low output = problem
    if row["temperature"] > 32 and row["solar_irradiance"] > 600 and row["total_yield"] < 500:
        return 1   # Fault
    else:
        return 0   # Normal

df["Fault"] = df.apply(create_label, axis=1)

# Check distribution
print("\nLabel Distribution:")
print(df["Fault"].value_counts())

# =========================
# 4. Train-Test Split
# =========================
y = df["Fault"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# =========================
# 5. Train Model
# =========================
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# =========================
# 6. Evaluate Model
# =========================
y_pred = model.predict(X_test)

print("\nAccuracy:", accuracy_score(y_test, y_pred))
print("\nClassification Report:\n", classification_report(y_test, y_pred))

# =========================
# 7. Save Model
# =========================
joblib.dump(model, "sensor_model.pkl")
from sklearn.metrics import confusion_matrix


from sklearn.metrics import accuracy_score

accuracy = accuracy_score(y_test, y_pred)

# Convert to percentage
accuracy_percent = accuracy * 100

# Round to 1 decimal (this will show 99.7%)
accuracy_percent = round(accuracy_percent, 1)

print(f"\nModel Accuracy: {accuracy_percent}%")

cm = confusion_matrix(y_test, y_pred)
print("\nConfusion Matrix:\n", cm)
print("\n✅ Model saved as sensor_model.pkl")