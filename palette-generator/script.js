const paletteContainer =
document.getElementById("palette");

const favoritesContainer =
document.getElementById("favorites");

let palette = [];
let locked =
[false,false,false,false,false];

function showToast(message){

    const toast =
    document.getElementById("toast");

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(()=>{

        toast.classList.remove("show");

    },2000);
}

function hslToHex(h,s,l){

    l/=100;

    const a=
    s*Math.min(l,1-l)/100;

    const f=n=>{

        const k=
        (n+h/30)%12;

        const color=
        l-a*Math.max(
        Math.min(k-3,9-k,1),
        -1);

        return Math.round(
            255*color
        )
        .toString(16)
        .padStart(2,"0");
    };

    return `#${f(0)}${f(8)}${f(4)}`;
}

function generateColors(){

    const hue =
    Math.floor(
    Math.random()*360
    );

    for(let i=0;i<5;i++){

        if(!locked[i]){

            palette[i] =
            hslToHex(

                (hue+i*25)%360,

                70 +
                Math.random()*15,

                45 +
                Math.random()*18

            );

        }

    }

}

function generatePalette(){

    generateColors();

    renderPalette();

    loadFavorites();
}

function renderPalette(){

    paletteContainer.innerHTML="";

    palette.forEach(
    (color,index)=>{

        const card =
        document.createElement("div");

        card.className=
        "color-card";

        if(locked[index])
        card.classList.add(
        "locked"
        );

        card.style.background=
        color;

        card.innerHTML=`

        <div class="lock-btn">
        ${
        locked[index]
        ?"🔒":"🔓"
        }
        </div>

        <div class="color-info">

            <div class="color-hex">
            ${color}
            </div>

        </div>
        `;

        card.addEventListener(
        "click",
        e=>{

            if(
            e.target.classList.contains(
            "lock-btn"
            )) return;

            navigator
            .clipboard
            .writeText(color);

            showToast(
            `${color} copied`
            );
        });

        card.querySelector(
        ".lock-btn"
        )
        .addEventListener(
        "click",
        e=>{

            e.stopPropagation();

            locked[index] =
            !locked[index];

            renderPalette();

        });

        paletteContainer
        .appendChild(card);

    });

    updateContrastSelectors();

}

function savePalette() {

    const saved =
        JSON.parse(
            localStorage.getItem("palettes")
        ) || [];

    const name = prompt(
        "Palette Name",
        `Palette ${saved.length + 1}`
    );

    if (!name) return;

    const newPalette = {
        id: Date.now(),
        name: name,
        colors: [...palette]
    };

    saved.push(newPalette);

    localStorage.setItem(
        "palettes",
        JSON.stringify(saved)
    );

    loadFavorites();

    showToast("Palette saved");
}

function renamePalette(id){

    const saved=
    JSON.parse(
    localStorage.getItem(
    "palettes"
    )) || [];

    const target=
    saved.find(
    p=>p.id===id
    );

    const newName=
    prompt(
    "New Name",
    target.name
    );

    if(!newName) return;

    target.name=newName;

    localStorage.setItem(
    "palettes",
    JSON.stringify(saved)
    );

    loadFavorites();
}

function updatePalette(id){

    const saved=
    JSON.parse(
    localStorage.getItem(
    "palettes"
    )) || [];

    const target=
    saved.find(
    p=>p.id===id
    );

    target.colors=
    [...palette];

    localStorage.setItem(
    "palettes",
    JSON.stringify(saved)
    );

    loadFavorites();

    showToast(
    "Palette updated"
    );
}

function deletePalette(id){

    let saved=
    JSON.parse(
    localStorage.getItem(
    "palettes"
    )) || [];

    saved=
    saved.filter(
    p=>p.id!==id
    );

    localStorage.setItem(
    "palettes",
    JSON.stringify(saved)
    );

    loadFavorites();

    showToast(
    "Palette deleted"
    );
}

function hexToRgb(hex){

    const v=
    hex.replace("#","");

    return{

        r:parseInt(
        v.slice(0,2),16),

        g:parseInt(
        v.slice(2,4),16),

        b:parseInt(
        v.slice(4,6),16)

    };
}

function luminance(r,g,b){

    const a=
    [r,g,b].map(v=>{

        v/=255;

        return v<=0.03928
        ?v/12.92
        :Math.pow(
        (v+0.055)
        /1.055,
        2.4
        );

    });

    return (
    a[0]*0.2126 +
    a[1]*0.7152 +
    a[2]*0.0722
    );
}

function contrastRatio(c1,c2){

    const l1 =
    luminance(
    ...Object.values(
    hexToRgb(c1)
    ));

    const l2 =
    luminance(
    ...Object.values(
    hexToRgb(c2)
    ));

    return (
    (Math.max(l1,l2)+0.05)
    /
    (Math.min(l1,l2)+0.05)
    ).toFixed(2);
}

function updateContrastSelectors(){

    foreground.innerHTML="";
    background.innerHTML="";

    palette.forEach(color=>{

        foreground.innerHTML +=
        `<option>${color}</option>`;

        background.innerHTML +=
        `<option>${color}</option>`;

    });
}

checkContrast.onclick=()=>{

    const fg=
    foreground.value;

    const bg=
    background.value;

    const ratio=
    contrastRatio(fg,bg);

    contrastResults.innerHTML=`
    <p>
    Ratio:
    <strong>${ratio}:1</strong>
    </p>

    <p class="${
    ratio>=4.5
    ?"pass":"fail"
    }">
    AA Normal:
    ${
    ratio>=4.5
    ?"PASS":"FAIL"
    }
    </p>

    <div
    class="preview-box"
    style="
    background:${bg};
    color:${fg};
    ">
    Accessibility Preview
    </div>
    `;
};

generatePalette();

document
.getElementById(
"generateBtn"
)
.onclick=
generatePalette;

document
.getElementById(
"saveBtn"
)
.onclick=
savePalette;

document
.getElementById(
"themeBtn"
)
.onclick=()=>{

document.body
.classList
.toggle("dark");

};



function loadFavorites() {

    favoritesContainer.innerHTML = "";

    const saved =
        JSON.parse(
            localStorage.getItem("palettes")
        ) || [];

    if (saved.length === 0) {

        favoritesContainer.innerHTML =
            "<p>No saved palettes yet.</p>";

        return;
    }

    saved.slice().reverse().forEach(item => {

        const card =
            document.createElement("div");

        card.className =
            "favorite-item";

        card.innerHTML = `
            <div class="favorite-colors">
                ${item.colors.map(color => `
                    <div style="background:${color}"></div>
                `).join("")}
            </div>

            <div class="favorite-content">

                <h4>${item.name}</h4>

                <div class="favorite-actions">

                    <button class="load-btn">
                        Load
                    </button>

                    <button class="edit-btn">
                        Rename
                    </button>

                    <button class="update-btn">
                        Update
                    </button>

                    <button class="delete-btn">
                        Delete
                    </button>

                </div>

            </div>
        `;

        card.querySelector(".load-btn")
            .addEventListener("click", () => {

                palette = [...item.colors];

                locked =
                    [false,false,false,false,false];

                renderPalette();

                showToast(
                    `${item.name} loaded`
                );
            });

        card.querySelector(".edit-btn")
            .addEventListener("click", () => {

                renamePalette(item.id);

            });

        card.querySelector(".update-btn")
            .addEventListener("click", () => {

                updatePalette(item.id);

            });

        card.querySelector(".delete-btn")
            .addEventListener("click", () => {

                deletePalette(item.id);

            });

        favoritesContainer.appendChild(card);

    });

}