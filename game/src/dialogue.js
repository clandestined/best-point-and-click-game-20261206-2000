// dialogue.js — every line in the game, and Bram's memory.
// Bram is the one who remembers: the line he gives depends on the
// flags in state, so a player who helped him hears a different ending
// from one who walked straight past him. Nothing here is combined
// blindly — each puzzle step is a line of the story, told by a person.

export const LINES = {
  intro: {
    speaker: 'Mara',
    text: 'Storm’s coming in off the sea, and the lamp is dark. The Gull is due before nightfall — I have to get the light back on.',
  },
  lampDark: {
    speaker: 'Mara',
    text: 'The great lamp is cold and dark. It needs oil — and a spark to wake it.',
  },
  lampOiled: {
    speaker: 'Mara',
    text: 'The lamp drinks the oil. Now it only wants a spark.',
  },
  lampNeedsOil: {
    speaker: 'Mara',
    text: 'A spark alone won’t catch — the lamp is dry as bone. It needs oil first.',
  },
  chestLocked: {
    speaker: 'Mara',
    text: 'Locked. The sea chest — Father’s chest. The key’s been in my pocket all along.',
  },
  chestOpen: {
    speaker: 'Mara',
    text: 'There — the oil can, still half full. Father always kept it ready.',
  },
  chestEmpty: {
    speaker: 'Mara',
    text: 'Nothing left in the chest but old rope and the smell of salt.',
  },
  shipNear: {
    speaker: 'Mara',
    text: 'The Gull, beating in toward the rocks. Her captain trusts my light. I can’t let him down.',
  },
  shipSafe: {
    speaker: 'Mara',
    text: 'There she turns — safe past the rocks. The light did its work.',
  },
  wrongUse: {
    speaker: 'Mara',
    text: 'That won’t help here.',
  },
  keyOnLamp: {
    speaker: 'Mara',
    text: 'The lamp has no keyhole. It wants oil and fire, not brass.',
  },
  oilOnBram: {
    speaker: 'Bram',
    text: 'Oil? On an old man? Save it for the lamp, girl.',
  },
  keyOnBram: {
    speaker: 'Bram',
    text: 'Keep your key, Mara. The chest is yours to open.',
  },
};

// Bram's lines, chosen by what Mara has already done. The order of
// the checks is the story: the ending first, then the favour repaid,
// then the first meeting — and whether she opened the chest alone.
export function bramLine(state) {
  if (state.lampLit) {
    if (state.lanternLit) {
      return {
        speaker: 'Bram',
        text: 'You lit my lantern first, then the great lamp. Your mother did the same, once. She’d be proud of you, Mara.',
      };
    }
    return {
      speaker: 'Bram',
      text: 'The light’s back. You never did light my old lantern — but the ships don’t mind, and neither do I.',
    };
  }
  if (state.lanternLit && !state.chestOpened) {
    return {
      speaker: 'Bram',
      text: 'Ah — my lantern burns again. You’re a good girl. The lamp oil’s in your father’s chest, and the key’s in your pocket. Go on.',
    };
  }
  if (state.lanternLit && state.chestOpened) {
    return {
      speaker: 'Bram',
      text: 'Oil in hand, then. Pour it in the lamp and give it your fireflies’ spark. The Gull is counting on you.',
    };
  }
  if (state.chestOpened && !state.talkedToBram) {
    return {
      speaker: 'Bram',
      text: 'So you found the chest on your own. Stubborn, like your mother. The oil’s no good dry — pour it in the lamp, then spark it.',
    };
  }
  if (state.talkedToBram && !state.lanternLit) {
    return {
      speaker: 'Bram',
      text: 'My lantern’s still out, girl, and these old knees won’t climb. Light it with your fireflies and I’ll tell you where the oil hides.',
    };
  }
  return {
    speaker: 'Bram',
    text: 'Mara. The lamp’s dark and the storm’s coming. My lantern’s gone out too — light it with your fireflies, and I’ll tell you where the lamp oil hides.',
  };
}

// The ending card, shown once the beam sweeps and the ship turns.
export const ENDING = {
  title: 'THE GULL IS SAFE',
  text: 'The light sweeps the sea, and the ship turns away from the rocks. Gull Rock keeps its keeper — and its keeper keeps her word.',
};

// Say a line: fill the dialogue bar and start the typewriter.
export function say(state, speaker, text, now) {
  state.dialogue.speaker = speaker;
  state.dialogue.line = text;
  state.dialogue.shown = 0;
  state.dialogue.until = now + 1000 + text.length * 18 + 4200;
  state.dialogue.sticky = false;
}

// Advance the typewriter by the frame's elapsed time.
export function tickDialogue(state, now) {
  const d = state.dialogue;
  if (!d.line) return;
  d.shown = Math.min(d.line.length, d.shown + 1);
  if (!d.sticky && now > d.until) {
    d.line = '';
    d.speaker = '';
    d.shown = 0;
  }
}
