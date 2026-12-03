import type {StepCard,TemplateDef,TemplateId,Routine} from "./types";
export const STEP_LIBRARY: StepCard[] = [
  {
    "id": "wake",
    "label": "Wake up",
    "emoji": "🌅",
    "minutes": 5
  },
  {
    "id": "toilet",
    "label": "Toilet",
    "emoji": "🚽",
    "minutes": 3
  },
  {
    "id": "dress",
    "label": "Get dressed",
    "emoji": "👕",
    "minutes": 8
  },
  {
    "id": "breakfast",
    "label": "Breakfast",
    "emoji": "🥣",
    "minutes": 15
  },
  {
    "id": "teeth",
    "label": "Brush teeth",
    "emoji": "🪥",
    "minutes": 3
  },
  {
    "id": "shoes",
    "label": "Shoes and coat",
    "emoji": "👟",
    "minutes": 4
  },
  {
    "id": "leave",
    "label": "Leave the house",
    "emoji": "🚪",
    "minutes": 2
  },
  {
    "id": "bag",
    "label": "Hang up bag",
    "emoji": "🎒",
    "minutes": 2
  },
  {
    "id": "snack",
    "label": "Snack",
    "emoji": "🍎",
    "minutes": 10
  },
  {
    "id": "rest",
    "label": "Quiet rest",
    "emoji": "🌿",
    "minutes": 15
  },
  {
    "id": "homework",
    "label": "Homework or quiet work",
    "emoji": "📘",
    "minutes": 20
  },
  {
    "id": "play",
    "label": "Play",
    "emoji": "🧩",
    "minutes": 20
  },
  {
    "id": "tidy",
    "label": "Tidy up",
    "emoji": "🧺",
    "minutes": 8
  },
  {
    "id": "dinner",
    "label": "Dinner",
    "emoji": "🍽️",
    "minutes": 20
  },
  {
    "id": "bath",
    "label": "Bath or wash",
    "emoji": "🛁",
    "minutes": 15
  },
  {
    "id": "pjs",
    "label": "Pyjamas",
    "emoji": "🌙",
    "minutes": 5
  },
  {
    "id": "story",
    "label": "Story",
    "emoji": "📖",
    "minutes": 10
  },
  {
    "id": "lights",
    "label": "Lights down",
    "emoji": "💡",
    "minutes": 2
  },
  {
    "id": "sleep",
    "label": "Sleep",
    "emoji": "😴",
    "minutes": 0
  },
  {
    "id": "coat",
    "label": "Put on coat",
    "emoji": "🧥",
    "minutes": 3
  },
  {
    "id": "bag-out",
    "label": "Grab bag",
    "emoji": "🎒",
    "minutes": 2
  },
  {
    "id": "water",
    "label": "Drink of water",
    "emoji": "💧",
    "minutes": 2
  },
  {
    "id": "hug",
    "label": "Cuddle",
    "emoji": "💛",
    "minutes": 3
  }
];
export const TEMPLATES: TemplateDef[] = [
  {
    "id": "morning",
    "title": "Morning routine",
    "shortTitle": "Morning",
    "stepIds": [
      "wake",
      "toilet",
      "dress",
      "breakfast",
      "teeth",
      "shoes",
      "leave"
    ]
  },
  {
    "id": "after-school",
    "title": "After school",
    "shortTitle": "After school",
    "stepIds": [
      "bag",
      "snack",
      "rest",
      "homework",
      "play",
      "tidy",
      "dinner"
    ]
  },
  {
    "id": "bedtime",
    "title": "Bedtime routine",
    "shortTitle": "Bedtime",
    "stepIds": [
      "bath",
      "pjs",
      "teeth",
      "story",
      "lights",
      "sleep"
    ]
  },
  {
    "id": "leaving",
    "title": "Leaving the house",
    "shortTitle": "Leaving",
    "stepIds": [
      "toilet",
      "shoes",
      "coat",
      "bag-out",
      "leave"
    ]
  }
];
export const DEFAULT_TEMPLATE_ID: TemplateId = "morning";
export function getStepById(id:string):StepCard {const card=STEP_LIBRARY.find(x=>x.id===id); if(!card) throw new Error("Unknown step"); return card;}
export function createRoutineFromTemplate(id:TemplateId):Routine {const t=TEMPLATES.find(x=>x.id===id); if(!t) throw new Error("Unknown template"); return {templateId:id,title:t.title,steps:t.stepIds.map(id=>({...getStepById(id)})),updatedAt:new Date().toISOString()};}

STEP_LIBRARY.push(...[{"id": "extra-wash-hands", "label": "Wash hands", "emoji": "🧼", "minutes": 5, "category": "Personal care"}, {"id": "extra-brush-hair", "label": "Brush hair", "emoji": "🧼", "minutes": 5, "category": "Personal care"}, {"id": "extra-shower", "label": "Shower", "emoji": "🧼", "minutes": 5, "category": "Personal care"}, {"id": "extra-wash-face", "label": "Wash face", "emoji": "🧼", "minutes": 5, "category": "Personal care"}, {"id": "extra-use-deodorant", "label": "Use deodorant", "emoji": "🧼", "minutes": 5, "category": "Personal care"}, {"id": "extra-put-on-glasses", "label": "Put on glasses", "emoji": "🧼", "minutes": 5, "category": "Personal care"}, {"id": "extra-comb-hair", "label": "Comb hair", "emoji": "🧼", "minutes": 5, "category": "Personal care"}, {"id": "extra-trim-nails", "label": "Trim nails", "emoji": "🧼", "minutes": 5, "category": "Personal care"}, {"id": "extra-maths", "label": "Maths", "emoji": "📚", "minutes": 5, "category": "Learning"}, {"id": "extra-english", "label": "English", "emoji": "📚", "minutes": 5, "category": "Learning"}, {"id": "extra-science", "label": "Science", "emoji": "📚", "minutes": 5, "category": "Learning"}, {"id": "extra-reading", "label": "Reading", "emoji": "📚", "minutes": 5, "category": "Learning"}, {"id": "extra-writing", "label": "Writing", "emoji": "📚", "minutes": 5, "category": "Learning"}, {"id": "extra-online-lesson", "label": "Online lesson", "emoji": "📚", "minutes": 5, "category": "Learning"}, {"id": "extra-art", "label": "Art", "emoji": "📚", "minutes": 5, "category": "Learning"}, {"id": "extra-music", "label": "Music", "emoji": "📚", "minutes": 5, "category": "Learning"}, {"id": "extra-project-work", "label": "Project work", "emoji": "📚", "minutes": 5, "category": "Learning"}, {"id": "extra-learning-break", "label": "Learning break", "emoji": "📚", "minutes": 5, "category": "Learning"}, {"id": "extra-library-visit", "label": "Library visit", "emoji": "📚", "minutes": 5, "category": "Learning"}, {"id": "extra-revision", "label": "Revision", "emoji": "📚", "minutes": 5, "category": "Learning"}, {"id": "extra-make-bed", "label": "Make bed", "emoji": "🏠", "minutes": 5, "category": "Home"}, {"id": "extra-feed-pets", "label": "Feed pets", "emoji": "🏠", "minutes": 5, "category": "Home"}, {"id": "extra-walk-dog", "label": "Walk dog", "emoji": "🏠", "minutes": 5, "category": "Home"}, {"id": "extra-wash-dishes", "label": "Wash dishes", "emoji": "🏠", "minutes": 5, "category": "Home"}, {"id": "extra-laundry", "label": "Laundry", "emoji": "🏠", "minutes": 5, "category": "Home"}, {"id": "extra-fold-clothes", "label": "Fold clothes", "emoji": "🏠", "minutes": 5, "category": "Home"}, {"id": "extra-vacuum", "label": "Vacuum", "emoji": "🏠", "minutes": 5, "category": "Home"}, {"id": "extra-set-table", "label": "Set table", "emoji": "🏠", "minutes": 5, "category": "Home"}, {"id": "extra-clear-table", "label": "Clear table", "emoji": "🏠", "minutes": 5, "category": "Home"}, {"id": "extra-water-plants", "label": "Water plants", "emoji": "🏠", "minutes": 5, "category": "Home"}, {"id": "extra-take-bins-out", "label": "Take bins out", "emoji": "🏠", "minutes": 5, "category": "Home"}, {"id": "extra-clean-room", "label": "Clean room", "emoji": "🏠", "minutes": 5, "category": "Home"}, {"id": "extra-lunch", "label": "Lunch", "emoji": "🍴", "minutes": 5, "category": "Food"}, {"id": "extra-prepare-lunch", "label": "Prepare lunch", "emoji": "🍴", "minutes": 5, "category": "Food"}, {"id": "extra-cook-a-meal", "label": "Cook a meal", "emoji": "🍴", "minutes": 5, "category": "Food"}, {"id": "extra-choose-a-snack", "label": "Choose a snack", "emoji": "🍴", "minutes": 5, "category": "Food"}, {"id": "extra-make-a-sandwich", "label": "Make a sandwich", "emoji": "🍴", "minutes": 5, "category": "Food"}, {"id": "extra-eat-fruit", "label": "Eat fruit", "emoji": "🍴", "minutes": 5, "category": "Food"}, {"id": "extra-pack-lunch", "label": "Pack lunch", "emoji": "🍴", "minutes": 5, "category": "Food"}, {"id": "extra-make-tea", "label": "Make tea", "emoji": "🍴", "minutes": 5, "category": "Food"}, {"id": "extra-car-journey", "label": "Car journey", "emoji": "🚗", "minutes": 5, "category": "Going out"}, {"id": "extra-bus-ride", "label": "Bus ride", "emoji": "🚗", "minutes": 5, "category": "Going out"}, {"id": "extra-train-ride", "label": "Train ride", "emoji": "🚗", "minutes": 5, "category": "Going out"}, {"id": "extra-shopping", "label": "Shopping", "emoji": "🚗", "minutes": 5, "category": "Going out"}, {"id": "extra-doctor-appointment", "label": "Doctor appointment", "emoji": "🚗", "minutes": 5, "category": "Going out"}, {"id": "extra-dentist-appointment", "label": "Dentist appointment", "emoji": "🚗", "minutes": 5, "category": "Going out"}, {"id": "extra-visit-family", "label": "Visit family", "emoji": "🚗", "minutes": 5, "category": "Going out"}, {"id": "extra-meet-friends", "label": "Meet friends", "emoji": "🚗", "minutes": 5, "category": "Going out"}, {"id": "extra-wait", "label": "Wait", "emoji": "🚗", "minutes": 5, "category": "Going out"}, {"id": "extra-cross-the-road", "label": "Cross the road", "emoji": "🚗", "minutes": 5, "category": "Going out"}, {"id": "extra-go-to-school", "label": "Go to school", "emoji": "🚗", "minutes": 5, "category": "Going out"}, {"id": "extra-return-home", "label": "Return home", "emoji": "🚗", "minutes": 5, "category": "Going out"}, {"id": "extra-walk", "label": "Walk", "emoji": "🏃", "minutes": 5, "category": "Movement"}, {"id": "extra-run", "label": "Run", "emoji": "🏃", "minutes": 5, "category": "Movement"}, {"id": "extra-cycle", "label": "Cycle", "emoji": "🏃", "minutes": 5, "category": "Movement"}, {"id": "extra-swim", "label": "Swim", "emoji": "🏃", "minutes": 5, "category": "Movement"}, {"id": "extra-dance", "label": "Dance", "emoji": "🏃", "minutes": 5, "category": "Movement"}, {"id": "extra-stretch", "label": "Stretch", "emoji": "🏃", "minutes": 5, "category": "Movement"}, {"id": "extra-football", "label": "Football", "emoji": "🏃", "minutes": 5, "category": "Movement"}, {"id": "extra-play-outside", "label": "Play outside", "emoji": "🏃", "minutes": 5, "category": "Movement"}, {"id": "extra-take-a-break", "label": "Take a break", "emoji": "🌿", "minutes": 5, "category": "Quiet time"}, {"id": "extra-listen-to-music", "label": "Listen to music", "emoji": "🌿", "minutes": 5, "category": "Quiet time"}, {"id": "extra-draw", "label": "Draw", "emoji": "🌿", "minutes": 5, "category": "Quiet time"}, {"id": "extra-read-a-book", "label": "Read a book", "emoji": "🌿", "minutes": 5, "category": "Quiet time"}, {"id": "extra-sit-quietly", "label": "Sit quietly", "emoji": "🌿", "minutes": 5, "category": "Quiet time"}, {"id": "extra-use-headphones", "label": "Use headphones", "emoji": "🌿", "minutes": 5, "category": "Quiet time"}, {"id": "extra-ask-for-help", "label": "Ask for help", "emoji": "🌿", "minutes": 5, "category": "Quiet time"}, {"id": "extra-choose-an-activity", "label": "Choose an activity", "emoji": "🌿", "minutes": 5, "category": "Quiet time"}, {"id": "extra-start-work", "label": "Start work", "emoji": "💼", "minutes": 5, "category": "Work"}, {"id": "extra-check-emails", "label": "Check emails", "emoji": "💼", "minutes": 5, "category": "Work"}, {"id": "extra-meeting", "label": "Meeting", "emoji": "💼", "minutes": 5, "category": "Work"}, {"id": "extra-take-notes", "label": "Take notes", "emoji": "💼", "minutes": 5, "category": "Work"}, {"id": "extra-finish-work", "label": "Finish work", "emoji": "💼", "minutes": 5, "category": "Work"}, {"id": "extra-plan-tomorrow", "label": "Plan tomorrow", "emoji": "💼", "minutes": 5, "category": "Work"}, {"id": "extra-pay-bills", "label": "Pay bills", "emoji": "💼", "minutes": 5, "category": "Work"}, {"id": "extra-check-calendar", "label": "Check calendar", "emoji": "💼", "minutes": 5, "category": "Work"}, {"id": "extra-change-of-plan", "label": "Change of plan", "emoji": "🔄", "minutes": 5, "category": "Changes"}, {"id": "extra-something-different", "label": "Something different", "emoji": "🔄", "minutes": 5, "category": "Changes"}, {"id": "extra-activity-cancelled", "label": "Activity cancelled", "emoji": "🔄", "minutes": 5, "category": "Changes"}, {"id": "extra-choose-an-alternative", "label": "Choose an alternative", "emoji": "🔄", "minutes": 5, "category": "Changes"}, {"id": "extra-free-time", "label": "Free time", "emoji": "🔄", "minutes": 5, "category": "Changes"}, {"id": "extra-put-toys-away", "label": "Put toys away", "emoji": "🌙", "minutes": 5, "category": "Bedtime"}, {"id": "extra-close-curtains", "label": "Close curtains", "emoji": "🌙", "minutes": 5, "category": "Bedtime"}, {"id": "extra-choose-a-story", "label": "Choose a story", "emoji": "🌙", "minutes": 5, "category": "Bedtime"}, {"id": "extra-set-alarm", "label": "Set alarm", "emoji": "🌙", "minutes": 5, "category": "Bedtime"}, {"id": "extra-say-goodnight", "label": "Say goodnight", "emoji": "🌙", "minutes": 5, "category": "Bedtime"}, {"id": "extra-put-clothes-away", "label": "Put clothes away", "emoji": "🌙", "minutes": 5, "category": "Bedtime"}]);
