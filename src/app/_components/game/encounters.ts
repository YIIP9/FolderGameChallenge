export type Encounter = {
  id: string;
  npcName: string;
  npcTitle: string;
  pitch: string[];
  url: string;
  /** Shown in the fake address bar */
  hostLabel: string;
  safe: boolean;
};

/** Each inner array is one “day” of inspections at the desk. */
export const DAYS: Encounter[][] = [
  [
    {
      id: "d1-a",
      npcName: "Mara Okonkwo",
      npcTitle: "School library volunteer",
      pitch: [
        "Hey—our summer reading list moved. Can you sanity-check this before I send it to parents?",
        "It should be the district CDN. Kids keep asking for the PDF.",
      ],
      url: "https://reads.springfield.edu.k12.us/summer-list.pdf",
      hostLabel: "reads.springfield.edu.k12.us",
      safe: true,
    },
    {
      id: "d1-b",
      npcName: "Jordan Lee",
      npcTitle: "“IT support” (chat)",
      pitch: [
        "Your account will be locked in 1 hour. Verify here now—I'm on the clock.",
        "I'm not trying to scare you, I just need the ticket closed.",
      ],
      url: "https://paypa1-security.net/verify-session",
      hostLabel: "paypa1-security.net",
      safe: false,
    },
    {
      id: "d1-c",
      npcName: "Sam Rivera",
      npcTitle: "Indie game jam friend",
      pitch: [
        "Build’s on itch.io—same page as last week, just a new zip.",
        "If the host looks weird, tell me and I’ll mirror it elsewhere.",
      ],
      url: "https://itch.io/jam/pixel-winter-26",
      hostLabel: "itch.io",
      safe: true,
    },
    {
      id: "d1-d",
      npcName: "Unknown caller",
      npcTitle: "Prize desk",
      pitch: [
        "CONGRATS! You were selected. Claim your headset before midnight.",
        "This is the official redemption portal. Don’t share the link.",
      ],
      url: "http://free-giveaway-prize.xyz/claim?uid=8f3a",
      hostLabel: "free-giveaway-prize.xyz",
      safe: false,
    },
    {
      id: "d1-e",
      npcName: "Priya Nandakumar",
      npcTitle: "Community radio volunteer",
      pitch: [
        "We’re hosting a youth open-mic. Here’s the signup sheet—public read-only.",
        "It’s on the station’s real domain; I can spell it out if you want.",
      ],
      url: "https://schedule.kxyz.fm/youth-open-mic-2026",
      hostLabel: "schedule.kxyz.fm",
      safe: true,
    },
  ],
  [
    {
      id: "d2-a",
      npcName: "Alex Kim",
      npcTitle: "Bandmate",
      pitch: [
        "Dropbox link for the stems—vocals are in /masters.",
        "If Dropbox blocks you, tell me and I’ll resend.",
      ],
      url: "https://www.dropbox.com/s/clq9m2a9h3v/stems-vocal.zip",
      hostLabel: "www.dropbox.com",
      safe: true,
    },
    {
      id: "d2-b",
      npcName: "“Amazon”",
      npcTitle: "Account alert",
      pitch: [
        "Unusual sign-in activity detected. Confirm it was you.",
        "We’ll freeze purchases until you respond.",
      ],
      url: "https://amaz0n-secure-verify.co/signin",
      hostLabel: "amaz0n-secure-verify.co",
      safe: false,
    },
    {
      id: "d2-c",
      npcName: "Rae Chen",
      npcTitle: "Mentor (Egg cohort)",
      pitch: [
        "Specs for the upload pipeline—read-only doc.",
        "Ping me if anything in the hostname looks off.",
      ],
      url: "https://docs.google.com/document/d/egg-upload-guidelines",
      hostLabel: "docs.google.com",
      safe: true,
    },
    {
      id: "d2-d",
      npcName: "WinBig",
      npcTitle: "Browser extension installer",
      pitch: [
        "One click and you’ll render2× faster. Artists on Egg use it.",
        "The download is served straight from this domain—no store.",
      ],
      url: "https://cdn.evilcodecave.ru/egg-boost-setup.exe",
      hostLabel: "cdn.evilcodecave.ru",
      safe: false,
    },
    {
      id: "d2-e",
      npcName: "Noah Patel",
      npcTitle: "Classmate (shared notes)",
      pitch: [
        "Shared Google Doc for the group project—comment access only.",
        "If the URL bar doesn’t say google.com, don’t open it.",
      ],
      url: "https://docs.google.com/document/d/1bCohortNotesSpring26",
      hostLabel: "docs.google.com",
      safe: true,
    },
  ],
  [
    {
      id: "d3-a",
      npcName: "Taylor Brooks",
      npcTitle: "Web dev study buddy",
      pitch: [
        "MDN page on URLs—clean reference for our homework.",
        "If you’re unsure about a host, compare it to this pattern.",
      ],
      url: "https://developer.mozilla.org/en-US/docs/Learn/Common_questions/Web_mechanics/What_is_a_URL",
      hostLabel: "developer.mozilla.org",
      safe: true,
    },
    {
      id: "d3-b",
      npcName: "Search “help”",
      npcTitle: "Pop-up assistant",
      pitch: [
        "Your PC is infected! Download the cleaner from this official-looking page.",
        "Hurry—this window can’t stay open long.",
      ],
      url: "https://g00gle-securityscanner.net/clean-tool",
      hostLabel: "g00gle-securityscanner.net",
      safe: false,
    },
    {
      id: "d3-c",
      npcName: "Ms. Alvarez",
      npcTitle: "Art teacher",
      pitch: [
        "Museum field trip waiver—district-approved PDF on their site.",
        "Double-check the .org and the museum name in the host.",
      ],
      url: "https://learn.metmuseum.org/education/waiver-youth-2026.pdf",
      hostLabel: "learn.metmuseum.org",
      safe: true,
    },
    {
      id: "d3-d",
      npcName: "Teams notice",
      npcTitle: "Fake Microsoft login",
      pitch: [
        "Your Microsoft365 session expired. Re-authenticate to keep email.",
        "Use your school password here—same as Outlook.",
      ],
      url: "https://login.microsoftonline.secure-auth.xyz/common/oauth2",
      hostLabel: "login.microsoftonline.secure-auth.xyz",
      safe: false,
    },
    {
      id: "d3-e",
      npcName: "Chris Okada",
      npcTitle: "Open-source club",
      pitch: [
        "Repo for the sound-tool we forked—read the README before installing.",
        "Host should be github.com with a normal project path.",
      ],
      url: "https://github.com/audacity/audacity",
      hostLabel: "github.com",
      safe: true,
    },
  ],
  [
    {
      id: "d4-a",
      npcName: "Short link bot",
      npcTitle: "DM from stranger",
      pitch: [
        "Yo—check this clip, it’s hilarious. Link expires in 10 minutes.",
        "Trust me, it’s not sketchy. Everyone’s clicking it.",
      ],
      url: "https://bit.ly/free-vbuckz-claim-now",
      hostLabel: "bit.ly",
      safe: false,
    },
    {
      id: "d4-b",
      npcName: "Creative Commons",
      npcTitle: "License chooser (real)",
      pitch: [
        "Official license picker—helps you tag uploads correctly for Egg.",
        "If the lock icon and host match, you’re good.",
      ],
      url: "https://creativecommons.org/choose/",
      hostLabel: "creativecommons.org",
      safe: true,
    },
    {
      id: "d4-c",
      npcName: "“Discord”",
      npcTitle: "Download prompt",
      pitch: [
        "Voice update required—install from this mirror; Discord CDN is slow today.",
        "Your friends are already in the call.",
      ],
      url: "https://discord-app.net/download/update",
      hostLabel: "discord-app.net",
      safe: false,
    },
    {
      id: "d4-d",
      npcName: "Apple Support",
      npcTitle: "Article link",
      pitch: [
        "How to check storage on your Mac—straight from Apple.",
        "If it’s not support.apple.com, don’t use it for system stuff.",
      ],
      url: "https://support.apple.com/en-us/HT201906",
      hostLabel: "support.apple.com",
      safe: true,
    },
    {
      id: "d4-e",
      npcName: "Egg onboarding",
      npcTitle: "Welcome email (real)",
      pitch: [
        "Finish your profile—this goes to our real app subdomain.",
        "Compare the host to what your mentor sent in chat.",
      ],
      url: "https://app.egg.academy/onboarding/verify",
      hostLabel: "app.egg.academy",
      safe: true,
    },
  ],
];
