document.addEventListener("DOMContentLoaded", () => {
  const API_URL = "https://tyradex.vercel.app/api/v1/pokemon";

  let allPokemon = [];
  let filteredPokemon = [];
  let currentPage = 1;
  const pokemonPerPage = 25;

  const TEAMS_CONFIG = {
    rubis: { name: "Rubis", emoji: "💎" },
    saphir: { name: "Saphir", emoji: "💠" },
    emeraude: { name: "Émeraude", emoji: "💚" },
    platine: { name: "Platine", emoji: "⚪" },
  };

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

  function createPokemonCard(pokemon) {
    const card = document.createElement("div");
    card.className = "card";

    const types = pokemon.types.map((type) => type.name).join(" / ");
    const teams = getTeams();
    const pokemonTeams = Object.keys(teams).filter((team) =>
      teams[team].includes(pokemon.pokedex_id)
    );
    const teamEmojis =
      pokemonTeams.length > 0
        ? pokemonTeams.map((team) => TEAMS_CONFIG[team].emoji).join(" ")
        : "Aucune";

    let teamOptions = "";
    for (const teamId in TEAMS_CONFIG) {
      teamOptions += `<li><a class="dropdown-item" href="#" data-team-id="${teamId}">${TEAMS_CONFIG[teamId].emoji} ${TEAMS_CONFIG[teamId].name}</a></li>`;
    }

    card.innerHTML = `
        <img src="${pokemon.sprites.regular}" class="card-img-top" alt="${pokemon.name.fr}" loading="lazy">
        <div class="card-body">
            <h5 class="card-title">#${pokemon.pokedex_id} - ${pokemon.name.fr}</h5>
            <p class="card-text">Type: ${types}</p>
            <div class="d-flex justify-content-between align-items-center mb-2">
                <small>Équipes: ${teamEmojis}</small>
            </div>
            <div class="d-flex gap-2">
                <div class="dropdown flex-fill">
                    <button class="btn btn-success dropdown-toggle w-100" type="button" data-bs-toggle="dropdown">Ajouter</button>
                    <ul class="dropdown-menu">${teamOptions}</ul>
                </div>
                <a href="http://localhost/En_cours/Pokemon/pages/single.html?id=${pokemon.pokedex_id}" class="btn btn-primary">Détails</a>
            </div>
        </div>
    `;

    card.querySelector(".dropdown-menu").addEventListener("click", (e) => {
      e.preventDefault();
      if (e.target.matches(".dropdown-item")) {
        addToTeam(pokemon.pokedex_id, e.target.dataset.teamId);
      }
    });

    return card;
  }

  function addCardEventListeners() {
    const allDropdowns = document.querySelectorAll(".card .dropdown-toggle");
    allDropdowns.forEach((dropdown) => {
      dropdown.addEventListener("show.bs.dropdown", (event) => {
        event.target.closest(".card").classList.add("is-active");
      });
      dropdown.addEventListener("hide.bs.dropdown", (event) => {
        event.target.closest(".card").classList.remove("is-active");
      });
    });
  }

  function displayPokemon(pokemonList) {
    const mainElement = document.querySelector("main");
    mainElement.innerHTML = "";
    const startIndex = (currentPage - 1) * pokemonPerPage;
    const endIndex = startIndex + pokemonPerPage;
    const pokemonToDisplay = pokemonList.slice(startIndex, endIndex);

    pokemonToDisplay.forEach((pokemon) => {
      const card = createPokemonCard(pokemon);
      mainElement.appendChild(card);
    });
    addCardEventListeners();
  }

  function setupPagination() {
    const paginationContainer = document.querySelector(".pagination-container");
    if (!paginationContainer) return;
    paginationContainer.innerHTML = "";
    const pageCount = Math.ceil(filteredPokemon.length / pokemonPerPage);
    if (pageCount <= 1) return;

    const changePage = (page) => {
      currentPage = page;
      displayPokemon(filteredPokemon);
      setupPagination();
      window.scrollTo(0, 0);
    };

    const createButton = (text, page, isDisabled = false, isActive = false) => {
      const button = document.createElement("button");
      button.className = `btn page-btn ${isActive ? "active" : ""}`;
      button.innerHTML = text;
      button.disabled = isDisabled;
      if (page) {
        button.addEventListener("click", () => changePage(page));
      }
      return button;
    };

    const createEllipsis = () => {
      const ellipsis = document.createElement("span");
      ellipsis.className = "pagination-ellipsis";
      ellipsis.innerHTML = "...";
      return ellipsis;
    };

    paginationContainer.appendChild(
      createButton("Précédent", currentPage - 1, currentPage === 1)
    );
    const pagesToShow = new Set();
    pagesToShow.add(1);
    pagesToShow.add(pageCount);
    for (let i = -2; i <= 2; i++) {
      const page = currentPage + i;
      if (page > 0 && page <= pageCount) {
        pagesToShow.add(page);
      }
    }

    const sortedPages = Array.from(pagesToShow).sort((a, b) => a - b);
    let lastPage = 0;
    sortedPages.forEach((page) => {
      if (page - lastPage > 1) {
        paginationContainer.appendChild(createEllipsis());
      }
      paginationContainer.appendChild(
        createButton(page, page, false, page === currentPage)
      );
      lastPage = page;
    });
    paginationContainer.appendChild(
      createButton("Suivant", currentPage + 1, currentPage === pageCount)
    );
  }

  function updateFilterButtonCount() {
    const searchInput = document.getElementById("searchInput");
    const filterButton = document.getElementById("filterButton");
    if (!filterButton || !searchInput) return;

    const searchTermCount = searchInput.value.length > 0 ? 1 : 0;
    const selectedGensCount = document.querySelectorAll(
      "#generationList .selected"
    ).length;
    const selectedTypesCount = document.querySelectorAll(
      "#typeList .selected"
    ).length;
    const totalCount = searchTermCount + selectedGensCount + selectedTypesCount;

    if (totalCount > 0) {
      filterButton.textContent = `Filtrer (${totalCount})`;
    } else {
      filterButton.textContent = "Filtrer";
    }
  }

  function applyFilters() {
    const searchTerm = document
      .getElementById("searchInput")
      .value.toLowerCase();
    const selectedGens = Array.from(
      document.querySelectorAll("#generationList .selected")
    ).map((el) => parseInt(el.dataset.gen));
    const selectedTypes = Array.from(
      document.querySelectorAll("#typeList .selected")
    ).map((el) => el.dataset.type);

    filteredPokemon = allPokemon.filter((pokemon) => {
      const nameMatch = pokemon.name.fr.toLowerCase().includes(searchTerm);
      const genMatch =
        selectedGens.length === 0 || selectedGens.includes(pokemon.generation);
      const typeMatch =
        selectedTypes.length === 0 ||
        pokemon.types.some((type) => selectedTypes.includes(type.name));
      return nameMatch && genMatch && typeMatch;
    });

    currentPage = 1;
    displayPokemon(filteredPokemon);
    setupPagination();
    updateFilterButtonCount();
  }

  function setupFilters() {
    document
      .getElementById("searchInput")
      ?.addEventListener("input", applyFilters);

    const generationList = document.getElementById("generationList");
    if (generationList) {
      for (let i = 1; i <= 9; i++) {
        generationList.innerHTML += `<li><a class="dropdown-item" href="#" data-gen="${i}">Génération ${i}</a></li>`;
      }
    }

    const allTypes = [
      ...new Set(allPokemon.flatMap((p) => p.types.map((t) => t.name))),
    ].sort();
    const typeList = document.getElementById("typeList");
    if (typeList) {
      allTypes.forEach((typeName) => {
        const typeImage = allPokemon
          .find((p) => p.types.some((t) => t.name === typeName))
          .types.find((t) => t.name === typeName).image;
        typeList.innerHTML += `<li><a class="dropdown-item d-flex align-items-center gap-2" href="#" data-type="${typeName}"><img src="${typeImage}" width="20" height="20" alt="${typeName}"/> ${typeName}</a></li>`;
      });
    }

    document
      .querySelectorAll("#generationList a, #typeList a")
      .forEach((item) => {
        item.addEventListener("click", (e) => {
          e.preventDefault();
          e.currentTarget.classList.toggle("selected");
          applyFilters();
        });
      });

    document.getElementById("resetFilters")?.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById("searchInput").value = "";
      document
        .querySelectorAll(".dropdown-item.selected")
        .forEach((el) => el.classList.remove("selected"));
      applyFilters();
    });
  }

  function addToTeam(pokemonId, teamId) {
    let teams = getTeams();
    if (teams[teamId].length >= 6) {
      alert(`L'équipe ${TEAMS_CONFIG[teamId].name} est déjà pleine.`);
      return;
    }
    Object.keys(teams).forEach((key) => {
      teams[key] = teams[key].filter((id) => id !== pokemonId);
    });
    teams[teamId].push(pokemonId);
    saveTeams(teams);
    displayPokemon(filteredPokemon);
  }

  async function initializeApp() {
    await Promise.all([
      loadComponent(
        "header",
        "http://localhost/En_cours/Pokemon/compo/header.html"
      ),
      loadComponent(
        "footer",
        "http://localhost/En_cours/Pokemon/compo/footer.html"
      ),
    ]);

    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("API non accessible");
      const data = await response.json();
      allPokemon = data.filter((p) => p.pokedex_id > 0);
      filteredPokemon = allPokemon;

      displayPokemon(filteredPokemon);
      setupPagination();
      setupFilters();
    } catch (error) {
      console.error(error);
    }
  }

  initializeApp();
});
