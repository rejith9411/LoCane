import { GoogleGenerativeAI } from "@google/generative-ai";
import { db } from "./firebase";
import { collection, addDoc, query, where, getDocs, limit, doc, updateDoc, orderBy } from "firebase/firestore";

const GEMINI_API_KEY = "AIzaSyB3JSZWenm4jKQvWFsJ986XTZyV3hcUM9w";
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// Helper function to calculate distance
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const tools = [
  {
    functionDeclarations: [
      {
        name: "find_and_assign_provider",
        description: "Find the nearest available service provider for a specific skill and assign the task.",
        parameters: {
          type: "OBJECT",
          properties: {
            skillNeeded: { type: "STRING", description: "The skill required, e.g., 'volunteer', 'plumbing', 'cleaning'" },
            details: { type: "STRING", description: "Details of the request" }
          },
          required: ["skillNeeded"]
        }
      },
      {
        name: "search_community_jobs",
        description: "Search for available job openings or requests in the database.",
        parameters: {
          type: "OBJECT",
          properties: { query: { type: "STRING" } }
        }
      }
    ]
  }
];

const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash-latest",
  tools: tools as any,
  systemInstruction: "You are the Locane AI Assistant. Use tools to help users find work or assign tasks. " +
    "Be proactive. If someone needs help or a service (like a volunteer, cleaner, etc.), always use 'find_and_assign_provider'. " +
    "Always respond in the user's language (Malayalam/Hindi/English)."
});

export async function processVoiceCommand(transcript: string, userId: string) {
  try {
    const chat = model.startChat();
    const result = await chat.sendMessage(transcript);
    const response = result.response;

    const calls = response.functionCalls();
    const call = calls ? calls[0] : null;

    if (call) {
      if (call.name === "search_community_jobs") {
        const queryVal = (call.args as any).query || transcript;
        return {
          message: `Searching for "${queryVal}"...`,
          action: 'search',
          query: queryVal
        };
      }

      if (call.name === "find_and_assign_provider") {
        const args: any = call.args;
        const skill = args.skillNeeded || "general";
        const userLoc = { lat: 8.5241, lng: 76.9366 };

        const providersRef = collection(db, "users");
        const q = query(
          providersRef,
          where("availability", "==", "Available"),
          where("approved", "==", true)
        );
        const providersSnap = await getDocs(q);

        let providers = providersSnap.docs
          .map(d => ({ id: d.id, ...d.data() } as any))
          .filter(p => p.skills?.some((s: string) => s.toLowerCase().includes(skill.toLowerCase())) ||
                       p.roles?.some((r: string) => r.toLowerCase().includes(skill.toLowerCase())));

        if (providers.length === 0) {
          await addDoc(collection(db, "requests"), {
            title: skill,
            description: args.details || transcript,
            status: "open",
            requesterId: userId,
            createdAt: Date.now()
          });
          return { message: `I couldn't find an available ${skill} nearby, so I've added your request to the community waiting list.`, action: 'posted' };
        }

        providers.sort((a, b) => {
          const distA = getDistance(userLoc.lat, userLoc.lng, a.location?.lat || 0, a.location?.lng || 0);
          const distB = getDistance(userLoc.lat, userLoc.lng, b.location?.lat || 0, b.location?.lng || 0);
          return distA - distB;
        });

        const best = providers[0];

        await addDoc(collection(db, "requests"), {
          title: skill,
          description: args.details || transcript,
          status: "accepted",
          requesterId: userId,
          acceptedBy: best.id,
          assignedTo: best.name,
          createdAt: Date.now()
        });

        return { message: `Success! I've assigned ${best.name} to help you. They are the closest available ${skill}.`, action: 'assigned' };
      }
    }

    let text = "I'm not sure how to help with that.";
    try {
      text = response.text();
    } catch (e) {
      if (call) text = "Processing your request...";
    }

    return { message: text, action: 'none' };

  } catch (error: any) {
    console.error("AI Service Error:", error);
    return { message: `I'm having trouble processing your request. Please try again.`, action: 'none' };
  }
}
