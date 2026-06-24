// characters.js — the playable roster. Only Arjuna is wired up for the first
// vertical slice, but every hero is defined here with its signature mechanic so
// adding a character-select screen later is pure wiring, not a rewrite.
(function (root) {
  'use strict';

  const CHARACTERS = {
    arjuna: {
      id: 'arjuna',
      name: 'Arjuna',
      epithet: 'The Peerless Archer',
      playable: true,
      // Visual palette
      skin: '#c98a5e',
      robe: '#2f5d8a',     // blue — Pandava
      accent: '#f2c14e',   // gold bow/ornaments
      // Movement & combat tuning
      moveSpeed: 3.2,
      jumpForce: 12.5,
      maxHp: 3,
      ability: 'archery', // hold to aim is overkill for v1; tap to loose an arrow
      arrowSpeed: 9,
      arrowCooldown: 18,  // frames between shots
      intro: "Arjuna draws the Gandiva. Cut a path across Kurukshetra, fell the Kaurava ranks, and reach Krishna's chariot.",
    },

    // ---- Defined for the roadmap; not yet selectable in the slice ----
    krishna: {
      id: 'krishna', name: 'Krishna', epithet: 'The Charioteer', playable: false,
      skin: '#6f8fd6', robe: '#e8b84b', accent: '#ffd966',
      moveSpeed: 3.6, jumpForce: 12.5, maxHp: 3, ability: 'chakra',
      intro: 'Krishna spins the Sudarshan Chakra — a returning blade that clears ranged foes.',
    },
    karna: {
      id: 'karna', name: 'Karna', epithet: 'Son of Surya', playable: false,
      skin: '#b97a4e', robe: '#9a2f2f', accent: '#f2c14e',
      moveSpeed: 3.0, jumpForce: 12.0, maxHp: 3, ability: 'kavach',
      intro: 'Karna fights behind the Kavach — divine armour that absorbs the first blow.',
    },
    duryodhana: {
      id: 'duryodhana', name: 'Duryodhana', epithet: 'The Kaurava King', playable: false,
      skin: '#a86a44', robe: '#5a2d6b', accent: '#d4af37', ability: 'gada',
      moveSpeed: 2.6, jumpForce: 11.0, maxHp: 4,
      intro: 'Duryodhana swings the gada — heavy, short-ranged, devastating.',
    },
    shakuni: {
      id: 'shakuni', name: 'Shakuni', epithet: 'The Dice-Master', playable: false,
      skin: '#9c7a55', robe: '#3a5a40', accent: '#cbb26a', ability: 'dice',
      intro: 'Shakuni bends fortune itself — a mode of traps, luck and cunning.',
    },
  };

  const api = { CHARACTERS, get: (id) => CHARACTERS[id] };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Characters = api;
})(typeof self !== 'undefined' ? self : this);
