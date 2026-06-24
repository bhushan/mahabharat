// story.js — the saga as data. Cutscenes are arrays of "beats"; the cutscene
// scene interprets each beat by which fields it carries:
//   { title, subtitle }          -> title card
//   { speaker, portrait, text }  -> character dialogue
//   { text }                     -> narration (storyteller voice)
// every beat may set `art` (an image key) as its backdrop.
(function (root) {
  'use strict';

  const PROLOGUE = [
    { art: 'keyart', text: 'Every war begins long before the first arrow. This one began with a throne, and a lie that everyone agreed to believe.' },
    { art: 'story_throne', text: 'Hastinapura. A blind king keeps a crown that was never meant to be his, holding it warm for the nephews he has quietly taught himself to fear.' },
    { art: 'story_throne', text: 'Two houses of cousins. The Pandavas, who raised a kingdom out of wasteland. The Kauravas, who could never forgive them for it.' },
    { art: 'story_dice', text: 'So the Pandavas were invited to play at dice. The game was rigged from the first throw. By the last, they had wagered their wealth, their freedom, and their wife — and lost all three.' },
    { art: 'story_exile', text: 'Thirteen years of exile bought a fragile peace. The Pandavas paid it in full. When they returned to claim what was promised, they were offered nothing — not even five villages.' },
    { art: 'keyart', text: 'Now two armies face each other on the field of Kurukshetra. Eighteen days of war are coming. A million men will die. And no one here is wholly in the right.' },
  ];

  const CHAPTERS = [
    {
      id: 'arjuna',
      numeral: 'Chapter I',
      title: 'The Reluctant Bow',
      pov: 'arjuna',
      locked: false,
      level: 'LEVEL_1',
      intro: [
        { title: 'Chapter I', subtitle: 'The Reluctant Bow', art: 'keyart' },
        { art: 'keyart', text: 'Dawn at Kurukshetra. The conches have sounded. Between the waiting armies, a single chariot rolls into the open ground and halts.' },
        { art: 'portrait_arjuna', speaker: 'Arjuna', portrait: 'portrait_arjuna', text: 'Krishna — stop here. Let me look at the men I am being asked to kill.' },
        { art: 'portrait_arjuna', speaker: 'Arjuna', portrait: 'portrait_arjuna', text: 'There stands my teacher. My grandfather. My own cousins. What kingdom is worth this blood? Let them keep it. I will not lift the Gandiva.' },
        { art: 'portrait_krishna', speaker: 'Krishna', portrait: 'portrait_krishna', text: 'You grieve for men already dead, Arjuna. You did not begin this war, and laying down your bow will not end it. You can only choose to fail the moment it asks of you.' },
        { art: 'portrait_krishna', speaker: 'Krishna', portrait: 'portrait_krishna', text: 'Stand. Do the terrible, necessary thing, and leave the rest to me. Now — look up. They are already coming.' },
        { art: 'background', text: 'Arjuna lifted the bow.' },
      ],
      outro: [
        { art: 'keyart', text: 'The Kaurava line broke against him. Arjuna cut through it as he was born to do, and by dusk the ground was his.' },
        { art: 'portrait_arjuna', speaker: 'Arjuna', portrait: 'portrait_arjuna', text: 'We hold the field. I feel nothing but the weight of everyone no longer standing on it.' },
        { art: 'portrait_krishna', speaker: 'Krishna', portrait: 'portrait_krishna', text: 'That weight is what it costs to see clearly. Carry it. The war is far from over — and across this field, a better man than most is fighting for the wrong side.' },
        { title: 'Next', subtitle: 'Karna — The Outsider\'s Loyalty', art: 'story_throne' },
      ],
    },

    // ---- Defined for the saga; unlocked in later parts ----
    { id: 'karna', numeral: 'Chapter II', title: "The Outsider's Loyalty", pov: 'karna', locked: true,
      teaser: 'A queen\'s firstborn, cast into a river and raised by a charioteer. Scorned by the very princes he outmatched. Karna owes his honour to one man alone — the man the Pandavas call their enemy.' },
    { id: 'krishna', numeral: 'Chapter III', title: "The Charioteer's Gambit", pov: 'krishna', locked: true,
      teaser: 'The god who refused to fight, yet shaped every death on the field. How far may you bend dharma before you have broken it?' },
    { id: 'duryodhana', numeral: 'Chapter IV', title: 'The King Who Was Denied', pov: 'duryodhana', locked: true,
      teaser: 'He believes the throne is his by right, and that the world has conspired to rob him. He is not entirely wrong.' },
    { id: 'shakuni', numeral: 'Chapter V', title: 'The Long Revenge', pov: 'shakuni', locked: true,
      teaser: 'Every loaded die was a sentence in a letter he has been writing for thirty years, addressed to the house that destroyed his own.' },
  ];

  const find = (id) => CHAPTERS.find((c) => c.id === id);

  root.MB = root.MB || {};
  root.MB.Story = { PROLOGUE, CHAPTERS, find };
})(window);
