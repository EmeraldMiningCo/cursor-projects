# CryptoScape Design Bible

## Overview
CryptoScape is a 3D isometric pixel-art MMORPG set in "Neo-Gielinor," a dystopian megacity. The game reimagines RuneScape's grind with full MMORPG features and enhanced exploration.

## Skills Depth
The game will feature 15 redesigned skills with mechanics, difficulty values (DV), sub-skills, perks, and synergies.

### Skill Table

| Skill | Description | DV | Sub-Skills | Perks | Synergies |
| --- | --- | --- | --- | --- | --- |
| Street Fighting | Hand-to-hand combat | 9-17 | Brawler, Dodger, Ripper | Basic Punch, Ripper Rage, Alley King, Chrome Fury | +15% dmg with Augmentation |
| Marksmanship | Ranged combat | 11-19 | Sniper, Drone Master, Trick Shot | Basic Shot, Sniper's Focus, Drone Swarm, Critical Hit | +20% accuracy with Netrunning |
| Cyber Defense | Defensive hacking | 10-18 | Firewall, Implant, Relic Shield | Basic Shield, Firewall Reflect, Implant Boost, Relic Protection | +10% synergy with Blockchain Engineering |
| Augmentation | Cybernetic enhancements | 12-20 | Limb Swap, Neural Link, Full Chrome | Basic Install, Neural Boost, Chrome Upgrade, Ripper Instinct | +15% speed with Hardware Fabrication |
| Netrunning | Hacking into corporate systems | 11-19 | Corporate, Black Market, Ghost Protocol | Basic Dive, Corporate Access, Black Market Trade, Ghost Protocol Evade | +20% shards with Data Mining |
| Data Mining | Extracting valuable data | 10-18 | Node Extract, Algo Puzzle, Quantum Vein | Basic Extract, Node Boost, Algo Solve, Quantum Leap | +15% Ebits with DeFi Trading |
| Hardware Fabrication | Crafting hardware components | 9-17 | Simple Rig, Drone, Quantum | Basic Craft, Drone Build, Quantum Upgrade, Embedded Systems | +10% functional with Urban Foraging |
| Urban Foraging | Scavenging for resources | 8-16 | Slum Hunt, Black Market, Elite Scavenge | Basic Scavenge, Slum Hunter, Black Market Sale, Elite Scavenger | +15% rare tech with Synth Synthesis |
| Synth Synthesis | Creating synthetic substances | 10-18 | Basic Stims, Viral Hack, Nano-Cure | Basic Brew, Viral Boost, Nano-Upgrade, Cure All | +10% regen with Cyber Defense |
| Blockchain Engineering | Creating blockchain contracts | 9-17 | Simple Contract, Oracle, DeFi | Basic Code, Oracle Verify, DeFi Integrate, Sovereign Control | +10% verifs with Netrunning |
| DeFi Trading | Trading on decentralized exchanges | 11-19 | Basic Flip, Bot Arbitrage, Market Manipulation | Basic Trade, Bot Boost, Market Maker, Whale Watch | +15% arbitrage with Data Mining |
| Crypto Forging | Creating fake tokens | 8-16 | Basic Mint, Liquidity Add, Multi-Stake | Basic Forge, Liquidity Boost, Multi-Chain, Stake Boost | +10% backing with Hardware Fabrication |

## Tokenomics
- Uncapped Ebits: 1-15+ per action
- Burns: 0.5-1.5 fails/wagers
- Decay: 0.2 hourly unstaked

## Fake Trading
- Exchange Algorithm: +1-3% value sim
- P2P Escrow: 0.1 fee

## MMORPG Features
- Character creation: appearance/stats
- Chat/friends/guilds
- Crafting/inventory
- Bosses/raids/dungeons
- PvP/CTF
- Events

## Exploration
- 5 core worlds + 10 procedural variants
- 10 levels/world (DV 10-30, 5-50 Ebits)
- 20+ raids (bosses DV 15-25, 10-50 Ebits guild-syn 1.5x)
- 15 dungeons (procedural sub-scenes, branch paths 15-40 Ebits)

## Roadmap
- CATALYST relic buffs Sept 15

## Schemas
```json
{
  "skillXP": {
    "type": "object",
    "properties": {
      "skill": {"type": "string"},
      "level": {"type": "integer"},
      "xp": {"type": "integer"}
    }
  },
  "forgeParams": {
    "type": "object",
    "properties": {
      "supply": {"type": "integer"},
      "backing": {"type": "string"},
      "mint": {"type": "integer"},
      "fee": {"type": "number"}
    }
  }
}