import type { Opening } from "../types";

export const vienna: Opening = {
  id: "vienna",
  name: "Vienna Game",
  side: "white",
  summary:
    "Develop your knight to c3 first, which leaves the f-pawn free to attack the centre with f4. Against 2...Nf6 you play the sharp Vienna Gambit. Against other replies you develop calmly.",
  lines: [
    {
      id: "vienna-gambit",
      name: "Vienna Gambit",
      moves: [
        { san: "e4", note: "Takes space in the centre and opens lines for your queen and light-squared bishop." },
        { san: "e5", note: "Black claims an equal share of the centre." },
        { san: "Nc3", note: "Develops a knight and defends e4, while leaving your f-pawn free to advance." },
        { san: "Nf6", note: "Develops a knight and attacks e4, which your c3 knight defends." },
        {
          san: "f4",
          note: "Attacks e5 and offers a pawn to open the f-file.",
          notWhy: [
            "Defends e4 and gives your knight a safe square on f3.",
            "Opens the diagonal of your c1 bishop, so that it can develop.",
          ],
        },
        {
          san: "d5",
          note: "Black hits back in the centre by attacking e4.",
          notWhy: [
            "Black defends the pawn on e5 with another pawn.",
            "Black attacks the knight on c3 and forces it to move.",
          ],
        },
        { san: "fxe5", note: "Takes the pawn and attacks the knight on f6." },
        { san: "Nxe4", note: "Takes your pawn and puts the knight in the centre." },
        {
          san: "Nf3",
          note: "Develops a knight, defends e5 and stops ...Qh4+.",
          notWhy: [
            "Develops a knight, defends e5 and attacks d5.",
            "Develops a knight and attacks the one on e4.",
          ],
        },
        { san: "Be7", note: "Develops the bishop and gets ready to castle." },
        {
          san: "Qe2",
          note: "Attacks the knight on e4 and helps you castle queenside.",
          notWhy: [
            "Pins the knight on e4 to Black's king, so that it cannot move.",
            "Lets you castle kingside on your next move.",
          ],
        },
        { san: "Nxc3", note: "Trades knights instead of defending the one on e4." },
        { san: "dxc3", note: "Recaptures and opens lines for your c1 bishop and for a rook on the d-file." },
        { san: "c5", note: "Gains space and controls d4." },
        { san: "Bf4", note: "Develops the bishop and gives e5 more support." },
        { san: "Nc6", note: "Develops a knight and attacks e5." },
        { san: "O-O-O", note: "Gets your king safe and puts the rook on the d-file, where it attacks d5." },
        { san: "Be6", note: "Develops the bishop and defends d5." },
        { san: "h4", note: "Gains space on the kingside and supports a piece on g5." },
      ],
      planAfter:
        "Use g5 for a knight or bishop, and push your kingside pawns if Black castles there. Keep e5 well defended, because it holds your centre together.",
    },
    {
      id: "vienna-gambit-accepted",
      name: "Gambit Accepted",
      moves: [
        { san: "e4", note: "Takes space in the centre and opens lines for your queen and light-squared bishop." },
        { san: "e5", note: "Black claims an equal share of the centre." },
        { san: "Nc3", note: "Develops a knight and defends e4, while leaving your f-pawn free to advance." },
        { san: "Nf6", note: "Develops a knight and attacks e4, which your c3 knight defends." },
        { san: "f4", note: "Attacks e5 and offers a pawn to open the f-file." },
        { san: "exf4", note: "Black wins a pawn but gives up a share of the centre." },
        {
          san: "e5",
          note: "Attacks the knight, which has nowhere safe to go except back home.",
          notWhy: [
            "Attacks the pawn on f4, so that you win it back next move.",
            "Opens the c1 bishop's diagonal, so that it attacks f4 at once.",
          ],
        },
        {
          san: "Ng8",
          note: "Retreats, because you could take the knight on any other square.",
          notWhy: [
            "Retreats, because from g8 the knight defends the pawn on f4.",
            "Retreats, because Black wants to castle on the next move.",
          ],
        },
        { san: "Nf3", note: "Develops a knight, defends e5 and stops ...Qh4+." },
        { san: "d6", note: "Attacks e5 to break up your centre." },
        { san: "d4", note: "Supports e5 and lets your c1 bishop attack the f4 pawn." },
        { san: "dxe5", note: "Takes a second pawn and attacks d4." },
        {
          san: "Bb5+",
          note: "Gives check to provoke ...c6, which takes that square from Black's knight.",
          notWhy: [
            "Gives check to stop Black from castling for the rest of the game.",
            "Gives check and attacks e5, so that you win the pawn back next move.",
          ],
        },
        { san: "c6", note: "Blocks the check and attacks your bishop." },
        { san: "Bc4", note: "Moves the bishop to safety and aims it at f7." },
        { san: "Bb4", note: "Develops the bishop and pins your c3 knight to the king." },
        {
          san: "O-O",
          note: "Gets your king safe and out of the pin.",
          notWhy: [
            "Gets your king safe and lets the rook attack f4 at once.",
            "Gets your king safe and lets the rook defend c3.",
          ],
        },
        { san: "Nf6", note: "Develops the knight and gets ready to castle." },
        { san: "Nxe5", note: "Wins back a pawn and joins the bishop in attacking f7." },
        { san: "O-O", note: "Gets the king safe and gives f7 another defender." },
        { san: "Bxf4", note: "Wins back the second pawn and develops your last minor piece." },
      ],
      planAfter:
        "Your pieces are more active, and your rook is on the half-open f-file. Bring the queen to d3 or f3 and the other rook to e1, then aim at f7.",
    },
    {
      id: "vienna-nc6",
      name: "2...Nc6 line",
      moves: [
        { san: "e4", note: "Takes space in the centre and opens lines for your queen and light-squared bishop." },
        { san: "e5", note: "Black claims an equal share of the centre." },
        { san: "Nc3", note: "Develops a knight and defends e4, while leaving your f-pawn free to advance." },
        { san: "Nc6", note: "Develops a knight and defends e5." },
        { san: "Bc4", note: "Puts the bishop on an active diagonal aimed at f7, which only Black's king defends." },
        { san: "Nf6", note: "Develops a knight and attacks e4, which your c3 knight defends." },
        {
          san: "d3",
          note: "Gives e4 solid support and opens the c1 bishop's diagonal.",
          notWhy: [
            "Attacks e5 with a pawn, so that Black has to defend it.",
            "Lets the bishop on c4 retreat to d3 if a knight attacks it.",
          ],
        },
        { san: "Na5", note: "Attacks your bishop on c4, hoping to trade a knight for it." },
        {
          san: "Nge2",
          note: "Develops the knight and allows the trade, because a pawn will recapture on c4.",
          notWhy: [
            "Develops the knight and defends c4, so that Black cannot take the bishop.",
            "Develops the knight and attacks the one on a5, so that it has to retreat.",
          ],
        },
        { san: "Nxc4", note: "Black trades a knight for your bishop." },
        { san: "dxc4", note: "Recaptures and tightens your control of d5." },
        { san: "Bc5", note: "Develops the bishop and aims it at f2." },
        { san: "O-O", note: "Gets your king safe and gives f2 another defender." },
        { san: "d6", note: "Supports e5 and opens the c8 bishop's diagonal." },
        { san: "Qd3", note: "Develops the queen and clears d1 for a rook." },
        {
          san: "Be6",
          note: "Develops the bishop and attacks your pawn on c4.",
          notWhy: [
            "Develops the bishop and attacks your queen on d3.",
            "Develops the bishop and gives e5 another defender.",
          ],
        },
        { san: "b3", note: "Supports c4 with a pawn." },
        { san: "O-O", note: "Black gets the king safe." },
        {
          san: "Be3",
          note: "Offers to trade off Black's active bishop on c5.",
          notWhy: [
            "Attacks the pawn on e5 for the first time.",
            "Pins the knight on f6 to Black's queen.",
          ],
        },
      ],
      planAfter:
        "Use the strong d5 square for a knight and bring a rook to d1. When you are ready, push f4 to open lines on the kingside.",
    },
    {
      id: "vienna-bc5",
      name: "2...Bc5 line",
      moves: [
        { san: "e4", note: "Takes space in the centre and opens lines for your queen and light-squared bishop." },
        { san: "e5", note: "Black claims an equal share of the centre." },
        { san: "Nc3", note: "Develops a knight and defends e4, while leaving your f-pawn free to advance." },
        { san: "Bc5", note: "Develops the bishop and aims it at f2." },
        {
          san: "Nf3",
          note: "Develops a knight and attacks e5.",
          notWhy: [
            "Develops a knight and attacks c5.",
            "Develops a knight and defends the one on c3.",
          ],
        },
        { san: "d6", note: "Defends e5 and opens the c8 bishop's diagonal." },
        {
          san: "Na4",
          note: "Attacks the bishop on c5, so that you can trade a knight for it.",
          notWhy: [
            "Defends the pawn on e4, so that your other knight is free to move.",
            "Attacks the pawn on d6, which nothing defends at the moment.",
          ],
        },
        { san: "Bb6", note: "Keeps the bishop on its diagonal but allows the trade." },
        { san: "Nxb6", note: "Takes the bishop, so that you have two bishops against one." },
        {
          san: "axb6",
          note: "Recaptures and opens the a-file for the rook.",
          notWhy: [
            "Recaptures and opens a diagonal for the bishop on c8.",
            "Recaptures and stops you from castling queenside.",
          ],
        },
        { san: "d4", note: "Takes space and attacks e5 a second time." },
        {
          san: "Qe7",
          note: "Gives e5 another defender.",
          notWhy: [
            "Attacks the pawn on d4 with the queen.",
            "Pins the pawn on e4 to your king.",
          ],
        },
        { san: "Bd3", note: "Develops the bishop, defends e4 and gets ready to castle." },
      ],
      planAfter:
        "Castle and keep your two bishops, which get stronger as the position opens. Support d4 with c3 if Black attacks it, and put a rook on e1.",
    },
  ],
};
