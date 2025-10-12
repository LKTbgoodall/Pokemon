document.addEventListener("DOMContentLoaded", () => {
  const API_URL = "https://tyradex.vercel.app/api/v1/pokemon";

  const typeColors = {
    Normal: "#A8A77A",
    Feu: "#F08030",
    Eau: "#6890F0",
    Électrik: "#F8D030",
    Plante: "#78C850",
    Glace: "#98D8D8",
    Combat: "#C03028",
    Poison: "#A040A0",
    Sol: "#E0C068",
    Vol: "#A890F0",
    Psy: "#F85888",
    Insecte: "#A8B820",
    Roche: "#B8A038",
    Spectre: "#705898",
    Dragon: "#7038F8",
    Ténèbres: "#705848",
    Acier: "#B8B8D0",
    Fée: "#EE99AC",
  };

  function getPokemonIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get("id");
  }

  function applyImageBackgroundColor(pokemon) {
    const mainType = pokemon.types[0].name;
    const color = typeColors[mainType] || "#DDD";
    document.querySelector(
      ".pokemon-image-bg"
    ).style.backgroundColor = `${color}77`;
  }

  function displayPokemonDetails(pokemon) {
    document.title = `${pokemon.name.fr} - Pokédex`;
    applyImageBackgroundColor(pokemon);

    document.getElementById(
      "pokemon-name-id"
    ).textContent = `#${pokemon.pokedex_id} - ${pokemon.name.fr}`;
    document.getElementById("pokemon-image").src = pokemon.sprites.regular;
    document.getElementById("pokemon-category").textContent = pokemon.category;
    document.getElementById("pokemon-height").textContent = pokemon.height;
    document.getElementById("pokemon-weight").textContent = pokemon.weight;

    const typesContainer = document.getElementById("pokemon-types");
    typesContainer.innerHTML = "";
    pokemon.types.forEach((type) => {
      const typeElement = document.createElement("span");
      typeElement.className = "type-badge";
      typeElement.textContent = type.name;
      typeElement.style.backgroundColor = typeColors[type.name] || "#DDD";
      typesContainer.appendChild(typeElement);
    });

    const talentsContainer = document.getElementById("pokemon-talents");
    talentsContainer.innerHTML = "";
    pokemon.talents.forEach((talent) => {
      const talentElement = document.createElement("li");
      talentElement.innerHTML = `<strong>${talent.name}</strong> ${
        talent.tc ? '<span class="badge bg-success">Caché</span>' : ""
      }`;
      talentsContainer.appendChild(talentElement);
    });

    const statsContainer = document.getElementById("pokemon-stats");
    statsContainer.innerHTML = "";
    const statsOrder = ["hp", "atk", "def", "spe_atk", "spe_def", "vit"];
    const statsLabels = {
      hp: "PV",
      atk: "Attaque",
      def: "Défense",
      spe_atk: "Atq. Spé",
      spe_def: "Déf. Spé",
      vit: "Vitesse",
    };

    statsOrder.forEach((statKey) => {
      const statValue = pokemon.stats[statKey];
      const percentage = (statValue / 255) * 100;
      const statElement = document.createElement("div");
      statElement.className = "stat-row";
      statElement.innerHTML = `
                <div class="stat-name">${statsLabels[statKey]}</div>
                <div class="stat-bar-container">
                    <div class="stat-bar" style="width: ${percentage}%; background-color: ${
        percentage > 50 ? "#78C850" : "#F8D030"
      }"></div>
                </div>
                <div class="stat-value">${statValue}</div>
            `;
      statsContainer.appendChild(statElement);
    });

    displayEvolutions(pokemon);
  }

  async function displayEvolutions(pokemon) {
    const evolutionsContainer = document.getElementById("pokemon-evolutions");
    const evolutionsSection = document.getElementById("evolutions-section");

    const allEvolutions = [...(pokemon.pre || []), ...(pokemon.next || [])];
    if (allEvolutions.length === 0) return;

    evolutionsSection.style.display = "block";
    evolutionsContainer.innerHTML = "";

    for (const evo of allEvolutions) {
      try {
        const res = await fetch(`${API_URL}/${evo.pokedex_id}`);
        const evoData = await res.json();

        const evoCard = document.createElement("a");
        evoCard.className = "evolution-card";
        evoCard.href = `http://localhost/En_cours/Pokemon/pages/single.html?id=${evoData.pokedex_id}`;
        evoCard.innerHTML = `
                    <img src="${evoData.sprites.regular}" alt="${evoData.name.fr}" />
                    <span>#${evoData.pokedex_id} - ${evoData.name.fr}</span>
                    <small>${evo.condition}</small>
                `;
        evolutionsContainer.appendChild(evoCard);
      } catch (error) {
        console.error("Erreur de chargement d'une évolution:", error);
      }
    }
  }

  async function initializeApp() {
    const pokemonId = getPokemonIdFromURL();
    if (!pokemonId) {
      document.getElementById("error-message").textContent =
        "Aucun ID de Pokémon fourni.";
      document.getElementById("error-message").style.display = "block";
      document.getElementById("loading-message").style.display = "none";
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${pokemonId}`);
      if (!response.ok) throw new Error("Pokémon non trouvé.");
      const pokemon = await response.json();

      displayPokemonDetails(pokemon);

      document.getElementById("pokemon-card-container").style.display = "block";
    } catch (error) {
      document.getElementById("error-message").textContent = error.message;
      document.getElementById("error-message").style.display = "block";
    } finally {
      document.getElementById("loading-message").style.display = "none";
    }
  }

  initializeApp();
});
