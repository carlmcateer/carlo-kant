import type { Line, Move, Opening } from "../types";

/** A trap in the French Defence: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.Bd3 Nf6 5.e5 Nfd7 6.Nf3 O-O. */
const french: Line["start"] = {
  fen: "rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 3 7",
  note: "Your bishop aims at h7, your knight can reach g5, and your queen can follow to h5. Only Black's king guards h7.",
};

/** How Classic Mate begins, for the lines that share it. Its wrong answers for "Ask me why" are written there only. */
const sacrifice: Move[] = [
  { san: "Bxh7+", note: "Gives up the bishop to pull the king out from behind its pawns." },
  { san: "Kxh7", note: "Black takes. You have only a pawn for the bishop, so you must keep attacking." },
  { san: "Ng5+", note: "Checks the king and opens your queen's path to h5. The c1 bishop guards the knight." },
];

export const greekGift: Opening = {
  id: "greek-gift",
  name: "Greek Gift",
  side: "white",
  summary:
    "Give up a bishop on h7 to pull the castled king out, then attack with your knight and queen. Before you do it, check that your knight can reach g5, that your queen can reach h5, and that Black cannot bring a piece back to guard h7.",
  lines: [
    {
      id: "greek-gift-classic",
      name: "Classic Mate",
      start: french,
      moves: [
        {
          san: "Bxh7+",
          note: "Gives up the bishop to pull the king out from behind its pawns.",
          notWhy: [
            "Wins a pawn for nothing, because the king is not able to take back.",
            "Opens the h-file, so that the rook on h1 can join the attack.",
          ],
        },
        { san: "Kxh7", note: "Black takes. You have only a pawn for the bishop, so you must keep attacking." },
        {
          san: "Ng5+",
          note: "Checks the king and opens your queen's path to h5. The c1 bishop guards the knight.",
          notWhy: [
            "Checks the king and attacks the queen on d8 at the same time, so one of them must fall.",
            "Checks the king and pins the pawn on f7, so that it cannot move while the king stands on h7.",
          ],
        },
        { san: "Kg8", note: "The king goes back. Taking the knight would cost Black the queen, because your bishop takes back." },
        {
          san: "Qh5",
          alsoGood: ["Qd3"],
          note: "Threatens mate on h7, where your knight supports the queen.",
          notWhy: [
            "Pins the pawn on f7 to the king, so that it cannot move.",
            "Attacks the rook on f8, which has no safe square to go to.",
          ],
        },
        { san: "Re8", note: "Clears f8, so that the king can run there." },
        {
          san: "Qxf7+",
          note: "Takes the f7 pawn with check. Once that pawn is gone, your queen can give mate on g7 later.",
          notWhy: [
            "Takes the f7 pawn with check. It also wins the rook on e8, which no black piece defends.",
            "Takes the f7 pawn with check. It also keeps the king out of h8, so it must run to f8.",
          ],
        },
        { san: "Kh8", note: "Black's only legal move." },
        { san: "Qh5+", note: "Goes back to h5 with check, now that the f7 pawn is out of the way." },
        { san: "Kg8", note: "Again Black's only legal move." },
        { san: "Qh7+", note: "Drives the king to f8, the only square left." },
        { san: "Kf8", note: "The king keeps running." },
        { san: "Qh8+", note: "Chases the king to e7, where its own pieces are in the way." },
        { san: "Ke7", note: "Black's own pieces fill d7, d8, e8 and e6." },
        {
          san: "Qxg7#",
          note: "Mate. Your queen covers f8, f7 and f6, and your e5 pawn covers d6.",
        },
      ],
      planAfter:
        "Remember the order: Bxh7+, Ng5+, Qh5, then take on f7 before you chase the king. Black's best defence is to give up the queen for the knight with ...Qxg5. You take back with the bishop, and have a queen and a pawn for two minor pieces.",
    },
    {
      id: "greek-gift-king-g6",
      name: "King to g6",
      start: french,
      moves: [
        ...sacrifice,
        { san: "Kg6", note: "The king steps forward and attacks your knight." },
        {
          san: "h4",
          note: "Guards the knight again and prepares h5+, which chases the king further.",
          notWhy: [
            "Opens the h-file at once, so that the rook on h1 can give check.",
            "Guards the knight, which had no defender after the king attacked it.",
          ],
        },
        { san: "f5", note: "Blocks the diagonal from d3 to g6 and keeps your queen off g4." },
        {
          san: "h5+",
          note: "Drives the king to h6, the only square it has.",
          notWhy: [
            "Gives up the pawn, because the king has to take it.",
            "Guards the knight on g5 with a second pawn.",
          ],
        },
        { san: "Kh6", note: "Now only your knight stands between the king and your bishop on c1." },
        {
          san: "Nxe6+",
          alsoGood: ["Nf7+"],
          note: "The knight steps aside, so the c1 bishop gives check. The knight attacks the queen on d8.",
          notWhy: [
            "The knight itself gives check from e6, and it attacks the queen on d8 at the same time.",
            "The knight steps aside, so the queen on d1 gives check. The knight attacks the rook on f8.",
          ],
        },
        { san: "Kh7", note: "The king steps out of the check, but the queen is lost." },
        { san: "Nxd8", note: "Wins the queen." },
      ],
      planAfter:
        "Black takes your knight on d8, and you have a queen and two pawns for a bishop and a knight. Castle, bring out the c1 bishop and use the extra queen. When the king comes to g6, look at h4 first: h5+ is a strong threat.",
    },
    {
      id: "greek-gift-king-h6",
      name: "King to h6",
      start: french,
      moves: [
        ...sacrifice,
        { san: "Kh6", note: "The king steps onto your c1 bishop's diagonal, with only your knight in between." },
        {
          san: "Nxf7+",
          alsoGood: ["Qd3", "Qg4", "Nxe6+"],
          note: "Double check from the knight and the c1 bishop. The knight also attacks the queen on d8.",
          notWhy: [
            "Gives up the knight, because the rook on f8 has to take it and leave the back rank.",
            "Pins the rook on f8 to the queen on d8, so that the rook is not able to take the knight.",
          ],
        },
        { san: "Kh7", note: "In a double check the king must move, so the rook has no time to take the knight." },
        { san: "Nxd8", alsoGood: ["Qh5+", "Qd3+"], note: "Wins the queen." },
      ],
      planAfter:
        "If the king goes to g6 instead of h7, you take the queen just the same. Black takes back on d8, and you have a queen and two pawns for a bishop and a knight. The quiet 3.Qd3 is even stronger, because it threatens mate on h7, but the double check is easier to play.",
    },
    {
      id: "greek-gift-declined",
      name: "Black Declines",
      start: french,
      moves: [
        sacrifice[0]!,
        { san: "Kh8", note: "Black leaves the bishop alone. You have already won a pawn, and the king is still in danger." },
        {
          san: "Ng5",
          note: "Guards the bishop on h7 and opens your queen's path to h5.",
          notWhy: [
            "Threatens to take on f7 next, which would be mate at once.",
            "Clears the bishop's way back to d3, which was blocked before.",
          ],
        },
        { san: "Be7", note: "Attacks your knight, which guards the bishop." },
        {
          san: "Qh5",
          alsoGood: ["h4", "Qg4", "Bd3"],
          note: "Sets up a discovered check. When the bishop leaves h7, your queen checks the king.",
          notWhy: [
            "Attacks the bishop on e7 a second time, so that Black has to move it away again.",
            "Pins the pawn on g7 to the king, so that it is no longer able to move to g6.",
          ],
        },
        { san: "Bxg5", note: "Takes one of your attackers." },
        { san: "Bxg5", alsoGood: ["Bd3+", "Nb5", "O-O"], note: "Takes back, and now your bishop attacks the queen on d8." },
        {
          san: "Qxg5",
          note: "Gives up the queen to stop the attack. After ...Qe8 your h7 bishop would step back with check, and Qh7 would be mate.",
        },
        { san: "Qxg5", note: "Wins the queen, although Black can now take the bishop on h7." },
      ],
      planAfter:
        "Black takes on h7, and you have a queen and a pawn for two minor pieces. Castle, bring your rooks into play and keep your queen near the open king.",
    },
    {
      id: "greek-gift-greco",
      name: "Greco's Open File",
      start: {
        fen: "r1bq1rk1/ppppbppp/2n1pn2/8/3PP2P/3B1N2/PPP2PP1/RNBQK2R w KQ - 1 6",
        note: "The knight on f6 guards h7, so the sacrifice has to wait. Black's bishop also covers g5, but your pawn is already on h4.",
      },
      moves: [
        {
          san: "e5",
          note: "Opens your d3 bishop's diagonal and attacks the knight that guards h7.",
          notWhy: [
            "Opens your c1 bishop's diagonal, so that it can support a knight on g5.",
            "Attacks the bishop on e7, so that it can no longer keep watch over g5.",
          ],
        },
        { san: "Nd5", note: "The knight finds a central square, but it no longer guards h7." },
        { san: "Bxh7+", alsoGood: ["c4"], note: "Now the sacrifice works, because only the king guards h7." },
        { san: "Kxh7", note: "Black takes the bishop." },
        {
          san: "Ng5+",
          note: "Offers the knight as well. If Black's bishop takes it, your pawn takes back and opens the h-file.",
          notWhy: [
            "Checks the king from a square that no black piece can reach, so the king has to move again.",
            "Checks the king and attacks the bishop on e7, so that Black loses one of the two pieces.",
          ],
        },
        { san: "Bxg5", note: "Black takes the knight, but that lets your rook in." },
        {
          san: "hxg5+",
          note: "Takes back and uncovers a check from the rook on h1.",
          notWhy: [
            "Takes back and gives check with the pawn, now on g5.",
            "Takes back and attacks the queen on d8 with the pawn.",
          ],
        },
        { san: "Kg8", note: "The king goes back. ...Kg6 loses even faster, to Qh5+." },
        { san: "Qh5", note: "Lines up with the rook on the h-file and threatens mate on h7." },
        { san: "f5", note: "Makes room for the king on f7." },
        {
          san: "g6",
          note: "Takes f7 away from the king again, so the mate cannot be stopped.",
          notWhy: [
            "Gives up the pawn, so that the g-file opens for your rook on h1.",
            "Attacks the rook on f8, so that Black has to move it away.",
          ],
        },
        { san: "Re8", note: "Clears f8 for the king, one move too late." },
        { san: "Qh8#", alsoGood: ["Qh7+"], note: "Mate. The rook guards your queen, and the g6 pawn covers f7." },
      ],
      planAfter:
        "Gioachino Greco showed this idea around 1620. A pawn on h4 changes everything: Black's bishop can take on g5, but then your rook joins in on the h-file. Remember e5 too, because a knight on f6 must be driven away first.",
    },
    {
      id: "greek-gift-colle",
      name: "Colle's King Hunt",
      start: {
        fen: "r1bqr1k1/pp1n1ppp/3bp3/8/3pB3/2P2N2/PP3PPP/R1BQR1K1 w - - 0 12",
        note: "Colle against O'Hanlon, Nice 1930. The bishop on e4 aims at h7, and no black knight stands on f6.",
      },
      moves: [
        { san: "Bxh7+", alsoGood: ["Qxd4", "Bc2", "Nxd4", "cxd4"], note: "Colle goes for the king instead of taking back on d4." },
        { san: "Kxh7", note: "Black takes the bishop." },
        { san: "Ng5+", note: "Checks the king and opens the queen's path from d1." },
        { san: "Kg6", note: "The losing move. After ...Kg8 Black can hold the balance." },
        {
          san: "h4",
          note: "Threatens h5+, to chase the king further from safety.",
          notWhy: [
            "Guards the knight on g5, which nothing else defended.",
            "Stops Black's rook from coming to the h-file.",
          ],
        },
        { san: "Rh8", note: "Guards h5, to stop your pawn." },
        {
          san: "Rxe6+",
          alsoGood: ["h5+"],
          note: "Opens up the king. If the f7 pawn takes the rook, Qd3+ leads to mate.",
          notWhy: [
            "Wins a pawn safely, because no black piece or pawn can take the rook.",
            "Pins the bishop on d6 to the king, so that it cannot leave the sixth rank.",
          ],
        },
        { san: "Nf6", note: "Blocks the check." },
        { san: "h5+", alsoGood: ["Qd3+"], note: "Drives the king to h6. If the rook takes the pawn, Qd3+ leads to mate." },
        { san: "Kh6", note: "The king steps onto your c1 bishop's diagonal, with only your knight in between." },
        { san: "Rxd6", alsoGood: ["Qd3", "Qg4", "Nxf7+"], note: "Wins the bishop and attacks the queen on d8." },
        { san: "Qa5", note: "Moves the queen to safety, where it also looks along the fifth rank." },
        {
          san: "Nxf7+",
          alsoGood: ["Qf3"],
          note: "Double check from the knight and the c1 bishop, so the king has to move.",
          notWhy: [
            "Check from the knight alone, which gives up the knight to open the f-file.",
            "Check from the bishop alone, while the knight attacks the queen on a5.",
          ],
        },
        { san: "Kh7", note: "Black's only legal move." },
        { san: "Ng5+", note: "Brings the knight back with another check." },
        { san: "Kg8", note: "Now the king stands on the diagonal from b3." },
        { san: "Qb3+", note: "Joins the attack with check. Black gave up here, because mate follows soon." },
      ],
      planAfter:
        "Be careful: here 2...Kg8 would have held, because the rook already stands on e8 and the king can run to f8. Before you give up the bishop, always work out what happens if the king goes back to g8.",
    },
  ],
};
