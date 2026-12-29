"""The words on the features page, and the geometry of its header and footer drawings."""

from math import cos, pi, sin

STEPS = [
    ("prayers", "Mark a prayer in one tap", "Late or missed? Mark that too.",
     "Today’s five prayers in the app. Fajr and Dhuhr are marked on time, and Asr is open with the choices On time, Late and Missed."),
    ("methods", "Times that match your mosque", "Choose the method it follows.",
     "The calculation method list in the app, with Muslim World League chosen."),
    ("week", "Your week, prayer by prayer", "Bright is on time. Darker is late.",
     "A week grid in the app, with a row for each prayer and a column for each day, above the streak and this month’s percentage."),
    ("month", "Look back over any month", "Tap a day to fix it.",
     "A month calendar in the app, with a bar under each day showing how many prayers were prayed."),
]

# The same words the app sends as reminders (mobile/lib/salah.ts), at sample times for Lahore in December.
DAY = [
    ("Fajr", "5:33 AM", 5.55, "The day begins here. Rise gently."),
    ("Dhuhr", "12:04 PM", 12.07, "Midday prayer time. Pause for a moment."),
    ("Asr", "2:47 PM", 14.78, "Mid-afternoon prayer time. Get ready."),
    ("Maghrib", "5:06 PM", 17.1, "The sun has set. Time to pray."),
    ("Isha", "6:28 PM", 18.47, "Close the day with prayer."),
]

# The sample week in the features: a row for each prayer, where 2 is on time, 1 is late and 0 is still to come.
WEEK = ["1222200", "2222200", "2222000", "2222000", "2222000"]

METHODS = [
    "Muslim World League", "University of Islamic Sciences, Karachi", "Umm al-Qura, Makkah", "Egyptian General Authority",
    "ISNA, North America", "Moonsighting Committee", "Dubai", "Kuwait", "Qatar", "Singapore", "Diyanet, Turkey", "Tehran",
]

QUESTIONS = [
    ("When can I download Siraj?", "Soon. Join the waiting list and we will email you."),
    ("Who can see my prayers?", "Only you. You can delete everything from the app at any time."),
    ("Do you store my location?", "No. Your location stays on your phone."),
    ("What will you do with my email?", "Tell you when Siraj is ready. Nothing else."),
]


def point(radius, turn):
    """A point on a circle, where turn 0 is the top and turn 1 is a full circle clockwise."""
    return round(radius * sin(2 * pi * turn), 1), round(-radius * cos(2 * pi * turn), 1)


def star(radius, points, step):
    return " ".join("{},{}".format(*point(radius, i * step % points / points)) for i in range(points))


# An astrolabe: a 24-hour ring with noon at the top and a mark at each prayer, around a twelve-pointed star.
ORBIT = {
    "ticks": [(*point(470, i / 96), *point(452 if i % 4 else 436, i / 96)) for i in range(96)],
    "marks": [(name, *point(400, (hour - 12) / 24)) for name, _, hour, _ in DAY],
    "stars": [star(330, 12, 5), star(238, 12, 5), star(330, 12, 1)],
    "petals": [round(i * 30) for i in range(12)],
}

# The sun's path across the day, 1000 wide. Fajr and Isha sit below the horizon at y = 260.
SKY = [(name, time, text, round(60 + (hour - 4.5) / 15 * 880), round(260 - 200 * sin(pi * (hour - 7) / 10.1))) for name, time, hour, text in DAY]

# Stars over the night prayers, scattered evenly by a fixed pattern: x, y and size.
STARS = [(round(i * 0.7549 % 1 * 1440), round(i * 0.5698 % 1 * 440), round(0.6 + i * 7 % 5 * 0.25, 2)) for i in range(1, 110)]

# Footer arches: x of each arch, and how far its lamp hangs.
ARCHES = [(i * 160, 150 + 34 * abs(4 - i)) for i in range(9)]
SKY_PATH = "M" + " L".join(f"{round(60 + h * 880 / 150)} {round(260 - 200 * sin(pi * (h / 10 - 2.5) / 10.1))}" for h in range(0, 151, 3))
