// Fictional sample repository for the public Pebble browser demo.
// Hand-written for the website: not exported from any real Pebble store, and
// it contains no real project, person or history. Each commit lists only the
// files it changes; `null` deletes a file.
export const demoRepo = {
  slug: "demo-garden-log",
  name: "demo-garden-log",
  description:
    "A made-up sample project: a tiny command-line log of when houseplants were watered. It exists only to show the browser.",
  author: "Demo Author",
  commits: [
    {
      date: "2026-11-02T09:15:00Z",
      subject: "Start the garden log",
      body: "Demo commit. Adds a README, a plant list and a script that prints it.",
      files: {
        "README.md": `# demo-garden-log

Sample project for the Pebble browser demo. Not a real project.

Usage: python garden.py
`,
        "garden.py": `"""Print the plants in plants.csv (demo)."""
import csv


def load(path="plants.csv"):
    with open(path, newline="") as f:
        return list(csv.DictReader(f))


for plant in load():
    print(plant["name"])
`,
        "plants.csv": `name,room
fern,bathroom
basil,kitchen
snake plant,hall
`,
      },
    },
    {
      date: "2026-11-04T18:40:00Z",
      subject: "Track watering dates",
      body: "Demo commit. Each plant records when it was last watered and how often it needs water.",
      files: {
        "garden.py": `"""Show how many days since each plant was watered (demo)."""
import csv
from datetime import date


def load(path="plants.csv"):
    with open(path, newline="") as f:
        return list(csv.DictReader(f))


today = date.today()
for plant in load():
    days = (today - date.fromisoformat(plant["watered"])).days
    print(f"{plant['name']}: {days} days")
`,
        "plants.csv": `name,room,watered,every_days
fern,bathroom,2026-11-01,3
basil,kitchen,2026-11-03,2
snake plant,hall,2026-10-20,14
`,
      },
    },
    {
      date: "2026-11-09T12:05:00Z",
      subject: "Add care notes",
      body: "Demo commit. Short notes per plant, kept next to the code.",
      files: {
        "docs/care-notes.md": `# Care notes (demo)

- fern: likes humidity; mist if the leaves curl.
- basil: pinch the tops so it grows bushy.
- snake plant: water only when the soil is dry.
`,
      },
    },
    {
      date: "2026-11-15T20:30:00Z",
      subject: "Show overdue plants first",
      body: "Demo commit. Sort by how overdue each plant is and mark the ones that need water now.",
      files: {
        "garden.py": `"""List plants, most overdue first (demo)."""
import csv
from datetime import date


def load(path="plants.csv"):
    with open(path, newline="") as f:
        return list(csv.DictReader(f))


def overdue(plant, today):
    days = (today - date.fromisoformat(plant["watered"])).days
    return days - int(plant["every_days"])


today = date.today()
for plant in sorted(load(), key=lambda p: overdue(p, today), reverse=True):
    late = overdue(plant, today)
    flag = "WATER NOW" if late > 0 else "ok"
    print(f"{plant['name']:<12} {flag}")
`,
        "README.md": `# demo-garden-log

Sample project for the Pebble browser demo. Not a real project.

Usage: python garden.py

Plants with days since watering > every_days are listed first as
"WATER NOW". Add a plant as a new line: <name>,<room>,<date>,<days>
`,
      },
    },
    {
      date: "2026-11-21T08:10:00Z",
      subject: "Retire the basil",
      body: "Demo commit. The basil went into a pasta sauce, so it leaves the list and the notes.",
      files: {
        "plants.csv": `name,room,watered,every_days
fern,bathroom,2026-11-19,3
snake plant,hall,2026-11-10,14
`,
        "docs/care-notes.md": `# Care notes (demo)

- fern: likes humidity; mist if the leaves curl.
- snake plant: water only when the soil is dry.
`,
      },
    },
  ] as { date: string; subject: string; body: string; files: Record<string, string | null> }[],
};
