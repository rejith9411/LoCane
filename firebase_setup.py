import firebase_admin
from firebase_admin import credentials, firestore

cred = credentials.Certificate("serviceAccountKey.json")
firebase_admin.initialize_app(cred)
db = firestore.client()

def assign_volunteer(task):
    volunteers_ref = db.collection("volunteers")
    available = volunteers_ref.where("status", "==", "available").limit(1).get()

    if available:
        volunteer = available[0]
        volunteers_ref.document(volunteer.id).update({"status": "assigned", "task": task})
        print(f"Volunteer {volunteer.id} assigned to {task}")
    else:
        print("No volunteers available right now.")
