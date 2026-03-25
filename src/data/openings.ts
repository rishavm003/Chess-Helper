export interface Opening {
  eco: string;
  name: string;
  moves: string;
  description: string;
}

export const OPENINGS: Opening[] = [
  { eco: 'B00', name: 'King\'s Pawn Opening', moves: 'e4', description: 'The most popular first move, controlling the center and freeing pieces.' },
  { eco: 'A00', name: 'Queen\'s Pawn Opening', moves: 'd4', description: 'A solid first move leading to positional play.' },
  { eco: 'C60', name: 'Ruy Lopez', moves: 'e4 e5 Nf3 Nc6 Bb5', description: 'One of the oldest and most respected openings, pressuring the e5 pawn indirectly.' },
  { eco: 'C01', name: 'French Defense', moves: 'e4 e6', description: 'Black immediately challenges White\'s center with a solid pawn structure.' },
  { eco: 'B10', name: 'Caro-Kann Defense', moves: 'e4 c6', description: 'A solid defense where Black prepares d5 without blocking the c8 bishop.' },
  { eco: 'B20', name: 'Sicilian Defense', moves: 'e4 c5', description: 'The most popular response to e4, leading to sharp asymmetric positions.' },
  { eco: 'D06', name: 'Queen\'s Gambit', moves: 'd4 d5 c4', description: 'White offers a pawn to gain central control and active piece play.' },
  { eco: 'E60', name: 'King\'s Indian Defense', moves: 'd4 Nf6 c4 g6', description: 'Black allows White a strong center then attacks it with pieces.' },
  { eco: 'A43', name: 'Benoni Defense', moves: 'd4 Nf6 c4 c5 d5', description: 'Black creates immediate central tension, leading to dynamic play.' },
  { eco: 'C44', name: 'King\'s Gambit', moves: 'e4 e5 f4', description: 'An aggressive opening where White sacrifices a pawn for rapid development.' },
  { eco: 'D30', name: 'Slav Defense', moves: 'd4 d5 c4 c6', description: 'A solid defense supporting d5 while keeping the c8-h3 diagonal open.' },
  { eco: 'E00', name: 'Catalan Opening', moves: 'd4 Nf6 c4 e6 g3', description: 'White combines the Queen\'s Gambit with a fianchetto of the king\'s bishop.' },
  { eco: 'A80', name: 'Dutch Defense', moves: 'd4 f5', description: 'Black immediately fights for e4, leading to unbalanced positions.' },
  { eco: 'B07', name: 'Pirc Defense', moves: 'e4 d6 d4 Nf6', description: 'Black allows White a strong center and counterattacks it later.' },
  { eco: 'C50', name: 'Italian Game', moves: 'e4 e5 Nf3 Nc6 Bc4', description: 'One of the oldest openings, targeting the f7 weakness.' },
  { eco: 'C42', name: 'Petrov Defense', moves: 'e4 e5 Nf3 Nf6', description: 'A solid counterattack against White\'s knight, leading to symmetrical play.' },
  { eco: 'B40', name: 'Sicilian Najdorf', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a5', description: 'The most theoretically complex variation of the Sicilian Defense.' },
  { eco: 'C65', name: 'Berlin Defense', moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6', description: 'A solid defense known for its endgame qualities, popularized by Kramnik.' },
  { eco: 'D70', name: 'Grünfeld Defense', moves: 'd4 Nf6 c4 g6 Nc3 d5', description: 'Black allows White a strong center then attacks it with pieces and pawns.' },
  { eco: 'E20', name: 'Nimzo-Indian Defense', moves: 'd4 Nf6 c4 e6 Nc3 Bb4', description: 'Black pins the knight to create doubled pawns and weaken White\'s structure.' },
  { eco: 'A10', name: 'English Opening', moves: 'c4', description: 'A flexible flank opening that transposes into many systems.' },
  { eco: 'A07', name: 'King\'s Indian Attack', moves: 'Nf3 d5 g3', description: 'A system where White builds a strong kingside setup.' },
  { eco: 'C20', name: 'Vienna Game', moves: 'e4 e5 Nc3', description: 'White develops the knight to support a later f4 push.' },
  { eco: 'B01', name: 'Scandinavian Defense', moves: 'e4 d5', description: 'Black immediately challenges White\'s e4 pawn in the center.' },
  { eco: 'C00', name: 'French Defense Advance', moves: 'e4 e6 d4 d5 e5', description: 'White advances the pawn to gain space, Black counterattacks on the queenside.' },
  { eco: 'B12', name: 'Caro-Kann Advance', moves: 'e4 c6 d4 d5 e5', description: 'White claims space in the center, leading to strategic battles.' },
  { eco: 'D00', name: 'London System', moves: 'd4 d5 Nf3 Nf6 Bf4', description: 'A solid setup for White that avoids heavy theory.' },
  { eco: 'A45', name: 'Trompowsky Attack', moves: 'd4 Nf6 Bg5', description: 'An early bishop move to create immediate imbalances.' },
  { eco: 'B06', name: 'Modern Defense', moves: 'e4 g6', description: 'Black uses a hypermodern approach, delaying central occupation.' },
  { eco: 'C30', name: 'King\'s Gambit Declined', moves: 'e4 e5 f4 Bc5', description: 'Black declines the gambit pawn and develops actively.' },
  { eco: 'C55', name: 'Two Knights Defense', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6', description: 'An active defense against the Italian Game.' },
  { eco: 'C47', name: 'Four Knights Game', moves: 'e4 e5 Nf3 Nc6 Nc3 Nf6', description: 'A solid, symmetrical opening often leading to maneuvering play.' },
  { eco: 'C41', name: 'Philidor Defense', moves: 'e4 e5 Nf3 d6', description: 'A solid but passive defense for Black.' },
  { eco: 'C25', name: 'Vienna Gambit', moves: 'e4 e5 Nc3 Nc6 f4', description: 'An aggressive variation of the Vienna Game.' },
  { eco: 'C45', name: 'Scotch Game', moves: 'e4 e5 Nf3 Nc6 d4', description: 'White immediately opens the center with d4.' },
  { eco: 'C02', name: 'French Defense Advance', moves: 'e4 e6 d4 d5 e5', description: 'White restricts Black\'s position with a central pawn wedge.' },
  { eco: 'C10', name: 'French Defense Classical', moves: 'e4 e6 d4 d5 Nc3 Nf6', description: 'Classical development in the French Defense.' },
  { eco: 'C15', name: 'French Defense Winawer', moves: 'e4 e6 d4 d5 Nc3 Bb4', description: 'A sharp, complex variation leading to tactical battles.' },
  { eco: 'B18', name: 'Caro-Kann Classical', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5', description: 'Solid development prioritizing safe piece placement.' },
  { eco: 'B30', name: 'Sicilian Defense Rossolimo', moves: 'e4 c5 Nf3 Nc6 Bb5', description: 'An anti-Sicilian aimed at rapid development and structure disruption.' },
  { eco: 'B33', name: 'Sicilian Sveshnikov', moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5', description: 'A dynamic line where Black accepts a backward pawn for activity.' },
  { eco: 'B90', name: 'Sicilian Najdorf (English Attack)', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3', description: 'A sharp attacking setup by White against the Najdorf.' },
  { eco: 'D31', name: 'Queen\'s Gambit Declined Exchange', moves: 'd4 d5 c4 e6 Nc3 c6 cxd5 exd5', description: 'White fixes the pawn structure early to play for an edge.' },
  { eco: 'D20', name: 'Queen\'s Gambit Accepted', moves: 'd4 d5 c4 dxc4', description: 'Black temporarily gives up the center to develop actively.' },
  { eco: 'E70', name: 'King\'s Indian Defense', moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6', description: 'Classical center control by White against the KID setup.' },
  { eco: 'E90', name: 'King\'s Indian Classical', moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O', description: 'The main line of the King\'s Indian Defense.' },
  { eco: 'D80', name: 'Grünfeld Defense Exchange', moves: 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5', description: 'White builds a massive center, Black aims to undermine it.' },
  { eco: 'E10', name: 'Bogo-Indian Defense', moves: 'd4 Nf6 c4 e6 Nf3 Bb4+', description: 'A solid alternative to the Queen\'s Indian, exchanging the dark bishop.' },
  { eco: 'E12', name: 'Queen\'s Indian Defense', moves: 'd4 Nf6 c4 e6 Nf3 b6', description: 'Black aims to control the center from afar with a fianchetto.' },
  { eco: 'A04', name: 'Zukertort Opening', moves: 'Nf3', description: 'A hypermodern opening retaining total flexibility.' },
];

export function detectOpening(moves: string[]): Opening | null {
  if (!moves || moves.length === 0) return null;
  
  const moveString = moves.join(' ');
  
  let bestMatch: Opening | null = null;
  let maxMatchLength = 0;

  for (const opening of OPENINGS) {
    if (moveString.startsWith(opening.moves)) {
      if (opening.moves.length > maxMatchLength) {
        maxMatchLength = opening.moves.length;
        bestMatch = opening;
      }
    }
  }

  return bestMatch;
}
