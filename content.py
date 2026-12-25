"""The words on the features page, and the geometry of its header and footer drawings."""

from math import cos, pi, sin

STEPS = [
    ("prayers", "Mark a prayer in one tap", "Tap once when you have prayed. Prayed late, or missed one? You can record that too, for today or any day before.",
     "Today’s five prayers in the app. Fajr and Dhuhr are marked on time, and Asr is open with the choices On time, Late and Missed."),
    ("methods", "Times that match your mosque", "Siraj works out prayer times on your phone. Pick the calculation method your mosque follows, and the earlier or later Asr.",
     "The calculation method list in the app, with Muslim World League chosen."),
    ("week", "Your week, prayer by prayer", "Bright squares are on time and darker ones are late, so you can see which prayer needs more care.",
     "A week grid in the app, with a row for each prayer and a column for each day, above the streak and this month’s percentage."),
    ("month", "Look back over any month", "A fuller bar means more prayers that day, and a moon marks Tahajjud. Tap a day to see it or correct it.",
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

FEATURES = [
    ("A countdown to the next prayer", "Open the app and the first thing you see is which prayer is next, and how long you have."),
    ("Reminders you control", "One switch turns on a notification at each prayer time. Turn it off just as easily."),
    ("Your streak", "See how many days in a row you have prayed all five."),
    ("Tahajjud", "Mark the nights you prayed, and see them beside your daily prayers."),
    ("Weekly progress", "A simple chart shows the share of prayers you kept each week."),
    ("Fix any past day", "Forgot to log yesterday? Go back and fill it in."),
    ("Both Asr times", "Choose the earlier time, or the later Hanafi time."),
    ("Your account, your choice", "Delete your account and everything in it from the app, at any time."),
]

METHODS = [
    "Muslim World League", "University of Islamic Sciences, Karachi", "Umm al-Qura, Makkah", "Egyptian General Authority",
    "ISNA, North America", "Moonsighting Committee", "Dubai", "Kuwait", "Qatar", "Singapore", "Diyanet, Turkey", "Tehran",
]

QUESTIONS = [
    ("When can I download Siraj?", "It is not in the App Store or Google Play yet. Join the waiting list and we will email you when it is."),
    ("Who can see my prayers?", "Only you. Your record is private to your account."),
    ("Do you store my location?", "No. Your location stays on your phone, where the prayer times are worked out."),
    ("What will you do with my email?", "Tell you when Siraj is ready for your phone. Nothing else."),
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

# Footer arches: x of each arch, and how far its lamp hangs.
ARCHES = [(i * 160, 150 + 34 * abs(4 - i)) for i in range(9)]
SKY_PATH = "M" + " L".join(f"{round(60 + h * 880 / 150)} {round(260 - 200 * sin(pi * (h / 10 - 2.5) / 10.1))}" for h in range(0, 151, 3))
