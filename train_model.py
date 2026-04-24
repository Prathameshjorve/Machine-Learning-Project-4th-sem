import torch
import torch.nn as nn
import torch.optim as optim
from torchvision import datasets, transforms, models
from torch.utils.data import DataLoader, random_split
from collections import Counter
import json

# =========================
# DEVICE
# =========================
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# =========================
# TRANSFORMS
# =========================
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.RandomHorizontalFlip(),
    transforms.RandomRotation(15),
    transforms.ColorJitter(brightness=0.2, contrast=0.2),
    transforms.ToTensor()
])

# =========================
# LOAD DATASET
# =========================
dataset = datasets.ImageFolder(
    root="Dataset/Faulty_solar_panel",
    transform=transform
)

# =========================
# TRAIN / TEST SPLIT
# =========================
train_size = int(0.8 * len(dataset))
test_size = len(dataset) - train_size

train_data, test_data = random_split(dataset, [train_size, test_size])

train_loader = DataLoader(train_data, batch_size=16, shuffle=True)
test_loader = DataLoader(test_data, batch_size=16)

classes = dataset.classes
print("Classes:", classes)

# =========================
# CLASS IMBALANCE HANDLING
# =========================
targets = [label for _, label in dataset]
class_count = Counter(targets)

weights = [1.0 / class_count[i] for i in range(len(class_count))]
weights = torch.tensor(weights).to(device)

criterion = nn.CrossEntropyLoss(weight=weights)

# =========================
# MODEL (RESNET18 🔥)
# =========================
model = models.resnet18(weights=models.ResNet18_Weights.DEFAULT)

# Freeze layers
for param in model.parameters():
    param.requires_grad = False

# Replace final layer
model.fc = nn.Linear(model.fc.in_features, len(classes))

model = model.to(device)

# =========================
# OPTIMIZER
# =========================
optimizer = optim.Adam(model.fc.parameters(), lr=0.0003)

# =========================
# TRAINING WITH BEST MODEL SAVE 🔥
# =========================
epochs = 20
best_acc = 0  # Track best accuracy

for epoch in range(epochs):
    model.train()
    total_loss = 0

    for images, labels in train_loader:
        images, labels = images.to(device), labels.to(device)

        outputs = model(images)
        loss = criterion(outputs, labels)

        optimizer.zero_grad()
        loss.backward()
        optimizer.step()

        total_loss += loss.item()

    print(f"\nEpoch {epoch+1}, Loss: {total_loss:.4f}")

    # =========================
    # VALIDATION AFTER EACH EPOCH
    # =========================
    model.eval()
    correct = 0
    total = 0

    with torch.no_grad():
        for images, labels in test_loader:
            images, labels = images.to(device), labels.to(device)

            outputs = model(images)
            _, predicted = torch.max(outputs, 1)

            total += labels.size(0)
            correct += (predicted == labels).sum().item()

    accuracy = 100 * correct / total
    print(f"Epoch {epoch+1} Accuracy: {accuracy:.2f}%")

    # =========================
    # SAVE BEST MODEL
    # =========================
    if accuracy > best_acc:
        best_acc = accuracy
        torch.save(model.state_dict(), "best_efficientnet_model.pth")
        print("🔥 Best model saved!")

# =========================
# FINAL SAVE (optional)
# =========================
torch.save(model.state_dict(), "solar_model.pth")
print("\n✅ Final Model saved!")

# =========================
# SAVE CLASS NAMES
# =========================
with open("classes.json", "w") as f:
    json.dump(classes, f)

print(f"\n🏆 Best Accuracy Achieved: {best_acc:.2f}%")