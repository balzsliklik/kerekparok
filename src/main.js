import 'bootstrap/dist/css/bootstrap.min.css';
import './style.css';

const url = "http://localhost:3000/kerekparok";
let kerekparok = [];

const init = async () => {
  document.getElementById("kerekparFelvetele").addEventListener("click", kerekparFelvetel);
  await loadData();
  tablazatGeneralas();
  statisztika();
}

const loadData = async () => {
  const valasz = await fetch(url);
  kerekparok = await valasz.json();
}

const frissites = async () => {
  await loadData();
  tablazatGeneralas();
  statisztika();
}

let kerekparFelvetel = async (esemeny) => {
  esemeny.preventDefault();
  let tipus = document.getElementById("input_tipus").value.trim();
  let ar = document.getElementById("input_ar").value.trim();
  let kerekmeret = document.getElementById("input_kerekmeret").value.trim().replace(",", ".");
  let elado = document.getElementById("input_elado").checked;
  let elektromos = document.getElementById("input_elektromos").checked;
  let hibak = [];
  if (tipus == "") {
    hibak.push("A típus megadása kötelező!");
  }
  if (ar == "") {
    hibak.push("Az ár megadása kötelező!");
  } else if (isNaN(ar) || Number(ar) <= 0) {
    hibak.push("Az ár csak pozitív szám lehet!");
  }
  if (kerekmeret == "") {
    hibak.push("A kerékméret megadása kötelező!");
  } else if (isNaN(kerekmeret) || Number(kerekmeret) <= 0) {
    hibak.push("A kerékméret csak pozitív szám lehet!");
  }
  document.getElementById("hibak").innerHTML = hibak.join("<br>");
  if (hibak.length > 0) {
    return;
  }

  let ujKerekpar = {
    tipus: tipus,
    ar: Number(ar),
    elado: elado,
    kerekmeret: Number(kerekmeret),
    elektromos: elektromos
  }
  await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(ujKerekpar)
  });
  document.querySelector("form").reset();
  await frissites();
}

let igenNem = (ertek) => {
  return ertek ? "igen" : "nem";
}

let modositas = async (id, adat) => {
  await fetch(url + "/" + id, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(adat)
  });
  await frissites();
}

let logikaiCella = (kerekpar, mezo) => {
  const cella = document.createElement("td");
  const szoveg = document.createElement("span");
  szoveg.textContent = igenNem(kerekpar[mezo]) + " ";
  const gomb = document.createElement("button");
  gomb.classList.add("btn", "btn-sm", "btn-outline-primary");
  if (kerekpar[mezo]) {
    gomb.textContent = "Átállít nemre";
  } else {
    gomb.textContent = "Átállít igenre";
  }
  gomb.addEventListener("click", () => {
    let adat = {};
    adat[mezo] = !kerekpar[mezo];
    modositas(kerekpar.id, adat);
  });
  cella.appendChild(szoveg);
  cella.appendChild(gomb);
  return cella;
}

let arCella = (kerekpar) => {
  const cella = document.createElement("td");
  if (kerekpar.ar < 150000) {
    cella.classList.add("table-success");
  } else if (kerekpar.ar > 500000) {
    cella.classList.add("table-danger");
  }

  const csokkentGomb = document.createElement("button");
  csokkentGomb.textContent = "-";
  csokkentGomb.classList.add("btn", "btn-sm", "btn-outline-secondary");
  if (kerekpar.ar <= 0) {
    csokkentGomb.disabled = true;
  }
  csokkentGomb.addEventListener("click", () => {
    if (kerekpar.ar > 0) {
      modositas(kerekpar.id, { ar: kerekpar.ar - 1 });
    }
  });

  const ertek = document.createElement("span");
  ertek.textContent = " " + kerekpar.ar + " ";

  const novelGomb = document.createElement("button");
  novelGomb.textContent = "+";
  novelGomb.classList.add("btn", "btn-sm", "btn-outline-secondary");
  novelGomb.addEventListener("click", () => {
    modositas(kerekpar.id, { ar: kerekpar.ar + 1 });
  });

  cella.appendChild(csokkentGomb);
  cella.appendChild(ertek);
  cella.appendChild(novelGomb);
  return cella;
}

let tablazatGeneralas = () => {
  let tablazat = document.getElementById("kerekparAdatok");
  tablazat.replaceChildren();
  kerekparok.forEach(kerekpar => {
    const sor = document.createElement("tr");

    const cellaTipus = document.createElement("td");
    cellaTipus.textContent = kerekpar.tipus;

    const cellaAr = arCella(kerekpar);
    const cellaElado = logikaiCella(kerekpar, "elado");

    const cellaMeret = document.createElement("td");
    cellaMeret.textContent = kerekpar.kerekmeret;
    if (kerekpar.kerekmeret >= 28) {
      cellaMeret.classList.add("fw-bold");
    } else if (kerekpar.kerekmeret <= 24) {
      cellaMeret.classList.add("text-primary");
    }

    const cellaElektromos = logikaiCella(kerekpar, "elektromos");

    const cellaMuveletek = document.createElement("td");
    const torlesGomb = document.createElement("button");
    torlesGomb.textContent = "Törlés";
    torlesGomb.classList.add("btn", "btn-danger");
    torlesGomb.addEventListener("click", async () => {
      if (confirm("Biztosan törlöd ezt: " + kerekpar.tipus + "?")) {
        await fetch(url + "/" + kerekpar.id, {
          method: "DELETE"
        });
        await frissites();
      }
    });
    cellaMuveletek.appendChild(torlesGomb);

    sor.appendChild(cellaTipus);
    sor.appendChild(cellaAr);
    sor.appendChild(cellaElado);
    sor.appendChild(cellaMeret);
    sor.appendChild(cellaElektromos);
    sor.appendChild(cellaMuveletek);
    tablazat.appendChild(sor);
  });
}

let statisztika = () => {
  let darab = kerekparok.length;
  let osszeg = 0;
  let elektromosDarab = 0;
  kerekparok.forEach(kerekpar => {
    osszeg += kerekpar.ar;
    if (kerekpar.elektromos) {
      elektromosDarab++;
    }
  });
  let atlag = 0;
  if (darab > 0) {
    atlag = Math.round(osszeg / darab);
  }
  document.getElementById("statDarab").textContent = darab;
  document.getElementById("statOsszeg").textContent = osszeg + " Ft";
  document.getElementById("statAtlag").textContent = atlag + " Ft";
  document.getElementById("statElektromos").textContent = elektromosDarab;
}

document.addEventListener("DOMContentLoaded", init);
