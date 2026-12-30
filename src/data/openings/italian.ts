import type { Opening } from "../types";

export const italian: Opening = {
  id: "italian",
  name: "Italian Game",
  side: "white",
  summary:
    "Develop quickly, point your bishop at f7 and castle early. In the quiet lines you build up with c3 and d3, then push d4 once your pieces are ready.",
  lines: [
    {
      id: "italian-giuoco-pianissimo",
      name: "Giuoco Pianissimo",
      moves: [
        { san: "e4", note: "Takes space in the centre and opens lines for your queen and light-squared bishop." },
        { san: "e5", note: "Black claims an equal share of the centre." },
        { san: "Nf3", note: "Develops a knight and attacks the pawn on e5." },
        { san: "Nc6", note: "Develops a knight and defends e5." },
        {
          san: "Bc4",
          note: "Puts the bishop on an active diagonal aimed at f7, which only Black's king defends.",
          notWhy: [
            "Pins the knight on c6 to Black's king, so that it cannot move.",
            "Attacks the pawn on e5 a second time, so Black has to defend it again.",
          ],
        },
        { san: "Bc5", note: "Black's bishop takes up the same kind of post, aiming at f2 and controlling d4." },
        {
          san: "c3",
          note: "Supports a later d4, so that a pawn can recapture there.",
          notWhy: [
            "Attacks the bishop on c5, so that it has to move again.",
            "Gives the pawn on e4 the extra defender that it needs.",
          ],
        },
        { san: "Nf6", note: "Develops a knight and attacks your undefended pawn on e4." },
        { san: "d3", note: "Defends e4 and keeps the centre solid, saving d4 for later." },
        { san: "d6", note: "Gives e5 a second defender and opens the c8 bishop's diagonal." },
        { san: "O-O", note: "Gets your king safe and brings the rook towards the centre." },
        { san: "O-O", note: "Black also gets the king safe and activates the rook." },
        { san: "Re1", note: "Gives e4 extra support and frees f1 for a knight on its way to g3." },
        {
          san: "a6",
          note: "Makes a retreat square on a7 for the bishop.",
          notWhy: [
            "Attacks your bishop on c4, so that it has to move.",
            "Opens the a-file, so that Black's rook can join the game.",
          ],
        },
        { san: "Bb3", note: "Leaves c4, where ...b5 or ...Na5 would attack the bishop, and stays aimed at f7." },
        { san: "Ba7", note: "Moves the bishop out of reach of your b4 and d4 pushes but keeps it on the same diagonal." },
        { san: "h3", note: "Takes g4 away from Black's bishop, so it cannot pin your f3 knight to the queen." },
        { san: "h6", note: "Takes g5 away from your bishop and knight." },
        { san: "Nbd2", note: "Develops your last knight, which usually heads for f1 and then g3." },
        { san: "Re8", note: "Puts the rook on the e-file, which gives e5 more support." },
        { san: "Nf1", note: "Heads for g3 and clears the way for your c1 bishop." },
        {
          san: "Be6",
          note: "Offers to trade bishops, because yours is aimed at f7.",
          notWhy: [
            "Gives the pawn on e5 another defender.",
            "Pins your f3 knight to the queen, so that it cannot move.",
          ],
        },
        { san: "Bc2", note: "Avoids the trade and tucks the bishop safely behind your d3 pawn." },
        { san: "d5", note: "Black strikes in the centre by attacking e4." },
        { san: "exd5", note: "Trades pawns, which lets your e1 rook attack the pawn on e5." },
        { san: "Bxd5", note: "Black recaptures with the bishop, which now attacks your f3 knight." },
        { san: "Ng3", note: "Brings the knight to a good post, where it controls e4 and f5." },
      ],
      planAfter:
        "Keep the pressure on e5, which your rook and knight both attack. Develop the c1 bishop, often to e3 or d2, and look for a good moment to push d4.",
    },
    {
      id: "italian-two-knights-d3",
      name: "Two Knights, quiet 4.d3",
      moves: [
        { san: "e4", note: "Takes space in the centre and opens lines for your queen and light-squared bishop." },
        { san: "e5", note: "Black claims an equal share of the centre." },
        { san: "Nf3", note: "Develops a knight and attacks the pawn on e5." },
        { san: "Nc6", note: "Develops a knight and defends e5." },
        { san: "Bc4", note: "Puts the bishop on an active diagonal aimed at f7, which only Black's king defends." },
        {
          san: "Nf6",
          note: "Develops the other knight and attacks your undefended pawn on e4.",
          notWhy: [
            "Develops the other knight and attacks your bishop on c4.",
            "Develops the other knight and gives e5 a second defender.",
          ],
        },
        {
          san: "d3",
          note: "Defends e4 and avoids the sharp lines that follow 4.Ng5.",
          notWhy: [
            "Attacks the pawn on e5 for a second time.",
            "Stops Black from castling on the next few moves.",
          ],
        },
        { san: "Be7", note: "Black develops modestly and gets ready to castle." },
        { san: "O-O", note: "Gets your king safe and brings the rook towards the centre." },
        { san: "O-O", note: "Black castles too, so both kings are safe." },
        { san: "Re1", note: "Gives e4 extra support and frees f1 for a knight later." },
        { san: "d6", note: "Gives e5 a second defender and opens the c8 bishop's diagonal." },
        { san: "c3", note: "Supports a later d4 and gives your bishop a retreat square on c2." },
        {
          san: "Na5",
          note: "Attacks your bishop on c4, hoping to trade a knight for it.",
          notWhy: [
            "Defends e5 from a square where no pawn can attack the knight.",
            "Attacks your pawn on b2, hoping to win it for free.",
          ],
        },
        { san: "Bb5", note: "Keeps the bishop by stepping out of the knight's reach." },
        { san: "a6", note: "Attacks the bishop with a pawn, so it has to move again." },
        { san: "Ba4", note: "Steps back to a square that the a5 knight does not attack." },
        { san: "b5", note: "Attacks the bishop once more and gains space on the queenside." },
        { san: "Bc2", note: "Tucks the bishop away safely, and it will back up e4 once your d-pawn advances." },
        { san: "c5", note: "Gains space and controls d4, where you want to push." },
        { san: "Nbd2", note: "Develops the knight, which is heading for f1 and then g3." },
        { san: "Nc6", note: "Brings the knight back from the edge to control d4." },
        { san: "Nf1", note: "Continues towards g3 and clears the way for your c1 bishop." },
        { san: "Re8", note: "Puts the rook on the e-file and frees f8 for the bishop." },
        {
          san: "h3",
          note: "Takes g4 away from Black's bishop, so it cannot pin your f3 knight to the queen.",
          notWhy: [
            "Attacks the knight on f6, so that it has to give up its control of the centre.",
            "Defends the knight on f3, so that your queen no longer has to.",
          ],
        },
        { san: "h6", note: "Takes g5 away from your bishop and knight." },
        { san: "Ng3", note: "Brings the knight to a good post, where it controls f5 and h5." },
      ],
      planAfter:
        "Aim for d4 to challenge Black's centre, or jump into f5 with the knight. Your bishop on c2 will back up e4 once the d-pawn moves.",
    },
    {
      id: "italian-hungarian",
      name: "Hungarian Defence",
      moves: [
        { san: "e4", note: "Takes space in the centre and opens lines for your queen and light-squared bishop." },
        { san: "e5", note: "Black claims an equal share of the centre." },
        { san: "Nf3", note: "Develops a knight and attacks the pawn on e5." },
        { san: "Nc6", note: "Develops a knight and defends e5." },
        { san: "Bc4", note: "Puts the bishop on an active diagonal aimed at f7, which only Black's king defends." },
        { san: "Be7", note: "Black avoids sharp play but puts no pressure on your centre." },
        {
          san: "d4",
          note: "Takes space in the centre and attacks e5 a second time.",
          notWhy: [
            "Attacks the bishop on e7 and gains time.",
            "Defends the pawn on e4 and closes the centre.",
          ],
        },
        { san: "d6", note: "Gives e5 a second defender and opens the c8 bishop's diagonal." },
        { san: "dxe5", note: "Trades pawns to open the d-file, so the queens will face each other once Black recaptures." },
        { san: "dxe5", note: "Takes back with the pawn to keep a foothold in the centre." },
        { san: "Qxd8+", note: "Trades queens with check, so Black must recapture at once." },
        {
          san: "Bxd8",
          note: "Recaptures with the bishop, because taking with the king would give up castling.",
          notWhy: [
            "Recaptures with the bishop, because the king is not allowed to take on d8.",
            "Recaptures with the bishop, because the knight is not able to reach d8.",
          ],
        },
        { san: "Nc3", note: "Develops a knight and defends e4 before Black attacks it." },
        { san: "Nf6", note: "Develops a knight and attacks e4, which your c3 knight defends." },
        { san: "Be3", note: "Develops your last minor piece and leaves you free to castle on either side." },
        {
          san: "a6",
          note: "Takes b5 away from your knight and bishop.",
          notWhy: [
            "Attacks your bishop on c4, so that it has to move.",
            "Defends the pawn on c7 a second time.",
          ],
        },
        { san: "O-O-O", note: "Gets your king safe and puts the rook on the open d-file." },
        { san: "Be7", note: "Develops the bishop so that Black can castle." },
        { san: "Nd5", note: "Jumps into the centre and attacks both c7 and e7." },
        { san: "Bd6", note: "Moves the bishop out of danger and defends c7." },
        { san: "Nxf6+", note: "Trades knights with check, which will damage Black's kingside pawns." },
        { san: "gxf6", note: "The only way to recapture, and it leaves Black with doubled f-pawns." },
        {
          san: "Nh4",
          note: "Heads for f5, where no black pawn can chase the knight away.",
          notWhy: [
            "Attacks the pawn on f6, which has just lost its defender.",
            "Attacks the pawn on h7, which the rook cannot defend.",
          ],
        },
      ],
      planAfter:
        "Put the knight on f5 and press on Black's weakened kingside pawns. The queens are off, so your king can help in the centre later.",
    },
  ],
};
