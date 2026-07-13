/**************************
 * VARIABLES GLOBALES
 **************************/
let scores = {1:0, 2:0};

// État des bonus (false = disponible, true = utilisé)
let usedBonus = {
  team1: { 1: false, 2: false, 3: false },
  team2: { 1: false, 2: false, 3: false }
};

let tournamentPlayers = [];
let tournamentRounds = [];
let tournamentFinished = false; 
let winnerSelected = false;     

/**************************
 * NAVIGATION
 **************************/
function goTo(id){
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if(id !== "compteurPoints") resetScore();
}

/**************************
 * COMPTEUR DE POINTS
 **************************/
function add(team,val){
  scores[team] += val;
  if(scores[team] < 0) scores[team] = 0;
  updateScore(team);
}

// Fonction bonus pour gérer les inputs
function addInput(team){
  const val = parseInt(document.getElementById("input"+team).value);
  if(!isNaN(val)){
    scores[team] += val;
    updateScore(team);
    document.getElementById("input"+team).value = "";
  }
}

function updateScore(team){
  const el = document.getElementById("s"+team);
  el.textContent = scores[team];
}

function resetScore(){
  scores = {1:0, 2:0};
  ["s1","s2"].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.textContent = "0";
  });
  ["input1","input2"].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.value="";
  });
}

/**************************
 * LANCE - PONG + (BONUS)
 **************************/
function useBonus(teamId, bonusId) {
  const teamKey = "team" + teamId;
  
  // Si déjà utilisé, on ne fait rien
  if (usedBonus[teamKey][bonusId]) return;

  // Marquer comme utilisé
  usedBonus[teamKey][bonusId] = true;

  // Désactiver visuellement le bouton cliqué
  const btn = document.getElementById(`b${teamId}-${bonusId}`);
  if (btn) {
    btn.classList.add("disabled");
    btn.disabled = true;
  }

  // Optionnel : un petit message pour confirmer l'action
  let msg = "";
  if (bonusId === 1) msg = `Équipe ${teamId} utilise : Enlève deux verres !`;
  if (bonusId === 2) msg = `Équipe ${teamId} utilise : L'adversaire tire les yeux fermés !`;
  if (bonusId === 3) msg = `Équipe ${teamId} utilise : Tire deux fois de suite !`;
  alert(msg);
}

function resetBonus() {
  usedBonus = {
    team1: { 1: false, 2: false, 3: false },
    team2: { 1: false, 2: false, 3: false }
  };
  
  // Réactiver tous les boutons de bonus
  document.querySelectorAll(".bonus-btn").forEach(btn => {
    btn.classList.remove("disabled");
    btn.disabled = false;
  });
}

/**************************
 * PDF
 **************************/
function openPDF(){
  window.open("regles.pdf","_blank");
}

/**************************
 * TOURNOI
 **************************/
function startTournament(){
  tournamentPlayers = [];
  tournamentRounds = [];
  tournamentFinished = false;
  winnerSelected = false;

  let num = parseInt(prompt("Nombre de joueurs / équipes ? (3 à 8)"));
  if(isNaN(num) || num < 3 || num > 8){
    alert("Nombre invalide (3 à 8)");
    return;
  }

  for(let i=0;i<num;i++){
    tournamentPlayers.push(prompt("Nom du joueur "+(i+1)));
  }

  tournamentPlayers.sort(() => Math.random() - 0.5);

  if(tournamentPlayers.length % 2 === 1){
    const solo = tournamentPlayers.pop();
    tournamentPlayers.unshift(solo);
  }

  generateBracket(tournamentPlayers);
}

function generateBracket(players){
  goTo("tournament");
  tournamentRounds = [];
  let p = [...players];

  let firstRound = [];
  for(let i=0;i<p.length;i+=2){
    firstRound.push([p[i], p[i+1] || ""]);
  }
  tournamentRounds.push(firstRound);

  let matches = firstRound.length;
  while(matches > 1){
    matches = Math.ceil(matches / 2);
    let round = [];
    for(let i=0;i<matches;i++){
      round.push(["",""]);
    }
    tournamentRounds.push(round);
  }

  renderBracket();
}

function renderBracket(){
  const container = document.getElementById("tournamentBracket");
  container.innerHTML = "";
  document.getElementById("tournamentWinner")?.remove();

  tournamentRounds.forEach((round,rIdx)=>{
    const roundDiv = document.createElement("div");
    roundDiv.className = "round";

    round.forEach((match,mIdx)=>{
      const matchDiv = document.createElement("div");
      matchDiv.className = "match";

      match.forEach((team,tIdx)=>{
        const teamDiv = document.createElement("div");
        teamDiv.className = "team";
        teamDiv.textContent = team || "—";

        if(team && !tournamentFinished){
          teamDiv.style.cursor = "pointer";
          teamDiv.onclick = () => selectWinner(rIdx, mIdx, tIdx);
        }

        matchDiv.appendChild(teamDiv);
      });

      roundDiv.appendChild(matchDiv);
    });

    container.appendChild(roundDiv);
  });
}

function selectWinner(roundIdx, matchIdx, teamIdx){
  if(winnerSelected) return; 
  const winner = tournamentRounds[roundIdx][matchIdx][teamIdx];
  if(!winner) return;

  const nextRoundIdx = roundIdx + 1;

  if(nextRoundIdx >= tournamentRounds.length){
    tournamentFinished = true;
    winnerSelected = true;

    const winnerEl = document.createElement("p");
    winnerEl.id = "tournamentWinner";
    winnerEl.style.fontSize = "24px";
    winnerEl.style.color = "#2c3e50";
    winnerEl.textContent = "Victoire : " + winner;
    document.getElementById("tournament").appendChild(winnerEl);
    return;
  }

  const nextMatchIdx = Math.floor(matchIdx / 2);
  const pos = matchIdx % 2;

  tournamentRounds[nextRoundIdx][nextMatchIdx][pos] = winner;
  renderBracket();
}