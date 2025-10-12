document.addEventListener("DOMContentLoaded", () => {
  const API_URL = "https://tyradex.vercel.app/api/v1/pokemon";

  const TEAMS_CONFIG = {
    rubis: { name: "Équipe Rubis", colorClass: "team-rubis", emoji: "💎" },
    saphir: { name: "Équipe Saphir", colorClass: "team-saphir", emoji: "💠" },
    emeraude: {
      name: "Équipe Émeraude",
      colorClass: "team-emeraude",
      emoji: "💚",
    },
    platine: {
      name: "Équipe Platine",
      colorClass: "team-platine",
      emoji: "⚪",
    },
  };

  function getTeamFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get("team") || "rubis";
  }

  const TEAM_ID = getTeamFromURL();

  async function loadComponent(selector, url) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Failed to load ${url}`);
      const text = await response.text();
      document.querySelector(selector).innerHTML = text;
    } catch (error) {
      console.error(error);
    }
  }

  function getTeams() {
    const teams = localStorage.getItem("pokemonTeams");
    return teams
      ? JSON.parse(teams)
      : { rubis: [], saphir: [], emeraude: [], platine: [] };
  }

  function saveTeams(teams) {
    localStorage.setItem("pokemonTeams", JSON.stringify(teams));
  }

  function applyTheme() {
    document.body.classList.add(`theme-${TEAM_ID}`);
    document.title = `${TEAMS_CONFIG[TEAM_ID].name} - Pokédex`;
  }

  function createPokemonCard(pokemon) {
    const card = document.createElement("div");
    card.className = "card";
    const types = pokemon.types.map((type) => type.name).join(" / ");

    let changeTeamOptions = "";
    for (const teamId in TEAMS_CONFIG) {
      if (teamId !== TEAM_ID) {
        changeTeamOptions += `<li><a class="dropdown-item" href="#" data-team-id="${teamId}">${TEAMS_CONFIG[teamId].emoji} ${TEAMS_CONFIG[teamId].name}</a></li>`;
      }
    }

    card.innerHTML = `
        <img src="${pokemon.sprites.regular}" class="card-img-top" alt="${pokemon.name.fr}" loading="lazy">
        <div class="card-body">
            <h5 class="card-title">${pokemon.name.fr}</h5>
            <p class="card-text">Type: ${types}</p>
            <div class="d-flex flex-wrap gap-2 mt-auto">
                <button class="btn btn-danger flex-fill">Retirer</button>
                <div class="dropdown flex-fill">
                    <button class="btn btn-warning dropdown-toggle w-100" type="button" data-bs-toggle="dropdown">Changer</button>
                    <ul class="dropdown-menu">${changeTeamOptions}</ul>
                </div>
            </div>
        </div>
    `;

    card
      .querySelector(".btn-danger")
      .addEventListener("click", () => removeFromTeam(pokemon.pokedex_id));
    card.querySelector(".dropdown-menu").addEventListener("click", (e) => {
      e.preventDefault();
      if (e.target.matches(".dropdown-item")) {
        changeTeam(pokemon.pokedex_id, e.target.dataset.teamId);
      }
    });

    return card;
  }

  async function displayTeam() {
    const teamContent = document.getElementById("teamContent");
    const emptyMessage = document.getElementById("emptyMessage");
    const teamHeader = document.getElementById("teamHeader");
    const teamNameEl = document.getElementById("teamName");
    const teamCountEl = document.getElementById("teamCount");

    const config = TEAMS_CONFIG[TEAM_ID];
    const teams = getTeams();
    const pokemonIds = teams[TEAM_ID] || [];

    teamHeader.className = `team-header ${config.colorClass}`;
    teamNameEl.textContent = `${config.emoji} ${config.name}`;
    teamCountEl.textContent = `${pokemonIds.length} / 6 Pokémon`;

    if (pokemonIds.length === 0) {
      teamContent.innerHTML = "";
      teamContent.style.display = "none";
      emptyMessage.style.display = "block";
    } else {
      teamContent.style.display = "grid";
      emptyMessage.style.display = "none";
      teamContent.innerHTML = "<p>Chargement des Pokémon...</p>";

      try {
        const pokemonPromises = pokemonIds.map((id) =>
          fetch(`${API_URL}/${id}`).then((res) => res.json())
        );
        const pokemonData = await Promise.all(pokemonPromises);

        teamContent.innerHTML = "";
        pokemonData.forEach((pokemon) => {
          teamContent.appendChild(createPokemonCard(pokemon));
        });
      } catch (error) {
        console.error(error);
        teamContent.innerHTML = "<p>Erreur de chargement.</p>";
      }
    }
  }

  function removeFromTeam(pokemonId) {
    let teams = getTeams();
    teams[TEAM_ID] = teams[TEAM_ID].filter((id) => id !== pokemonId);
    saveTeams(teams);
    displayTeam();
  }

  function changeTeam(pokemonId, newTeamId) {
    let teams = getTeams();
    if (teams[newTeamId].length >= 6) {
      alert(`L'équipe ${TEAMS_CONFIG[newTeamId].name} est déjà pleine.`);
      return;
    }

    teams[TEAM_ID] = teams[TEAM_ID].filter((id) => id !== pokemonId);
    teams[newTeamId].push(pokemonId);

    saveTeams(teams);
    displayTeam();
  }

  async function initializeApp() {
    applyTheme();
    await loadComponent(
      "header",
      "http://localhost/En_cours/Pokemon/compo/header.html"
    );
    await loadComponent(
      "footer",
      "http://localhost/En_cours/Pokemon/compo/footer.html"
    );
    document.getElementById("filters")?.remove();
    displayTeam();
  }

  initializeApp();
});
