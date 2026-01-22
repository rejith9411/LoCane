from transcribe import result
from agent import run_agent
from firebase_setup import assign_volunteer

user_text = result["text"]
task_plan = run_agent(user_text)
assign_volunteer(user_text)
