const screens=document.querySelectorAll(".screen");
document.querySelectorAll(".topic-card[data-screen]").forEach(b=>b.onclick=()=>showScreen(b.dataset.screen));
document.querySelectorAll(".backBtn").forEach(b=>b.onclick=()=>showScreen("mainMenu"));
function showScreen(id){
  screens.forEach(screen => screen.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo(0,0);

  if (id === "mainMenu") {
    playBackgroundMusic(menuMusic);
  } else if (id === "topic1Screen") {
    playBackgroundMusic(quizMusic);
  } else {
    playBackgroundMusic(menuMusic);
  }
}

const clickSound=new Audio("./sounds/click.wav"),correctSound=new Audio("./sounds/correct.wav"),wrongSound=new Audio("./sounds/wrong.wav"),winSound=new Audio("./sounds/win.wav");

/* =========================
   BACKGROUND MUSIC CONTROL
========================= */
const menuMusic = new Audio("./sounds/menu-music.mp3");
const quizMusic = new Audio("./sounds/quiz-music.mp3");

menuMusic.loop = true;
quizMusic.loop = true;
menuMusic.volume = 0.22;
quizMusic.volume = 0.20;

let activeBackgroundMusic = null;
let audioUnlocked = false;

function stopBackgroundMusic() {
  [menuMusic, quizMusic].forEach(audio => {
    audio.pause();
    audio.currentTime = 0;
  });
  activeBackgroundMusic = null;
}

function playBackgroundMusic(audio) {
  if (!audioUnlocked || !audio) return;

  [menuMusic, quizMusic].forEach(other => {
    if (other !== audio) {
      other.pause();
      other.currentTime = 0;
    }
  });

  activeBackgroundMusic = audio;

  const promise = audio.play();
  if (promise) {
    promise.catch(() => {});
  }
}

function pauseBackgroundForEffect() {
  if (activeBackgroundMusic && !activeBackgroundMusic.paused) {
    activeBackgroundMusic.pause();
  }
}

function resumeBackgroundAfterEffect() {
  if (!audioUnlocked || !activeBackgroundMusic) return;

  const promise = activeBackgroundMusic.play();
  if (promise) {
    promise.catch(() => {});
  }
}

function playEffectAndResume(effectSound) {
  pauseBackgroundForEffect();

  effectSound.pause();
  effectSound.currentTime = 0;

  const resume = () => {
    effectSound.removeEventListener("ended", resume);
    resumeBackgroundAfterEffect();
  };

  effectSound.addEventListener("ended", resume);

  const promise = effectSound.play();
  if (promise) {
    promise.catch(() => {
      window.setTimeout(resumeBackgroundAfterEffect, 900);
    });
  }
}

/* Browsers require the first click before audio can start. */
document.addEventListener("pointerdown", () => {
  if (audioUnlocked) return;
  audioUnlocked = true;

  const mainMenu = document.getElementById("mainMenu");
  if (mainMenu && mainMenu.classList.contains("active")) {
    playBackgroundMusic(menuMusic);
  }
}, { once: true });

function play(sound){sound.pause();sound.currentTime=0;const p=sound.play();if(p)p.catch(()=>{})}

const qBtns=document.querySelectorAll(".questionBtn"),choiceBtns=document.querySelectorAll(".choiceBtn");
const qPopup=document.getElementById("questionPopup"),rPopup=document.getElementById("resultPopup"),winPopup=document.getElementById("winPopup");
let currentIndex=null,currentBtn=null,done=new Set(),locked=false;
let activity1Score=0;
const activity1Attempted=new Set();
qBtns.forEach(btn=>btn.onclick=()=>{const i=Number(btn.dataset.index);if(done.has(i))return;play(clickSound);currentIndex=i;currentBtn=btn;locked=false;openQuestion(i)});
function openQuestion(i){const q=questions[i],opts=getChoices(q.answer),letters=["A","B","C","D"];questionTitle.textContent=`Question ${i+1}`;questionText.textContent=q.question;choiceBtns.forEach((b,x)=>{b.disabled=false;b.classList.remove("correct-answer","wrong-answer");b.dataset.answer=opts[x];b.textContent=`${letters[x]}. ${opts[x]}`});qPopup.classList.remove("hidden")}
choiceBtns.forEach(btn=>btn.onclick=()=>{
  if(locked)return;

  locked=true;

  const ok=btn.dataset.answer===questions[currentIndex].answer;
  const firstAttempt=!activity1Attempted.has(currentIndex);

  if(firstAttempt){
    activity1Attempted.add(currentIndex);

    if(ok){
      activity1Score++;
    }
  }

  if(ok){
    btn.classList.add("correct-answer");
    choiceBtns.forEach(b=>b.disabled=true);
    showResult(true);
    playEffectAndResume(correctSound);

    setTimeout(()=>{
      done.add(currentIndex);
      currentBtn.classList.add("done");
      currentBtn.textContent="✔";
      currentBtn.disabled=true;
      updateProgress();
      qPopup.classList.add("hidden");
      rPopup.classList.add("hidden");
      locked=false;
      currentIndex=null;

      if(done.size===questions.length){
        if(typeof window.saveActivityScore==="function"){
          window.saveActivityScore("activity1",activity1Score,questions.length);
        }

        stopBackgroundMusic();
        play(winSound);
        winPopup.classList.remove("hidden");
      }
    },1100);
  }else{
    btn.classList.add("wrong-answer");
    showResult(false);
    playEffectAndResume(wrongSound);

    setTimeout(()=>{
      btn.classList.remove("wrong-answer");
      btn.disabled=true;
      rPopup.classList.add("hidden");
      locked=false;
    },900);
  }
});
function showResult(ok){resultIcon.textContent=ok?"✔":"✖";resultMessage.textContent=ok?"CORRECT!":"WRONG!";const c=ok?"#35b84d":"#d83d3d";resultIcon.style.color=c;resultMessage.style.color=c;rPopup.classList.remove("hidden")}
function updateProgress(){progressText.textContent=`${done.size} / ${questions.length} Completed`}
function resetTopic1(){done.clear();activity1Score=0;activity1Attempted.clear();qBtns.forEach((b,i)=>{b.disabled=false;b.classList.remove("done");b.textContent=i+1});qPopup.classList.add("hidden");rPopup.classList.add("hidden");winPopup.classList.add("hidden");updateProgress()}
resetTopic1.onclick=resetTopic1;playAgain.onclick=resetTopic1;closeQuestion.onclick=()=>{if(!rPopup.classList.contains("hidden"))return;qPopup.classList.add("hidden");locked=false;currentIndex=null};

/* TOPIC 2: ACTIVITY 2 */
const classItems = [
  ["Cash", "Assets"],
  ["Account Receivable", "Assets"],
  ["Patent", "Assets"],
  ["Tools", "Assets"],
  ["Furniture and Fixture", "Assets"],
  ["Land", "Assets"],
  ["Office Equipment", "Assets"],
  ["Goodwill", "Assets"],
  ["Notes Payable", "Liabilities"],
  ["Mortgage Payable", "Liabilities"],
  ["Loan Payable", "Liabilities"],
  ["Drawings", "Equity"],
  ["Capital", "Equity"]
];

function shuffleActivity2Items(items) {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

function norm(value) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function markText(input, isCorrect) {
  input.classList.remove("correct-input", "wrong-input");
  input.classList.add(
    isCorrect ? "correct-input" : "wrong-input"
  );
}

function renderActivity2() {
  classificationList.innerHTML = "";

  const shuffledItems = shuffleActivity2Items(classItems);

  shuffledItems.forEach(([name, answer]) => {
    const row = document.createElement("div");
    row.className = "classification-row";

    row.innerHTML = `
      <label>${name}</label>
      <input
        class="text-answer"
        data-answer="${answer}"
        placeholder="Type answer"
        autocomplete="off"
      >
    `;

    classificationList.appendChild(row);
  });

  attachActivity2InputEvents();

  const firstInput =
    classificationList.querySelector(".text-answer");

  if (firstInput) {
    window.setTimeout(() => firstInput.focus(), 0);
  }
}

function attachActivity2InputEvents() {
  document
    .querySelectorAll("#classificationList .text-answer")
    .forEach(input => {
      input.addEventListener("input", () => {
        input.classList.remove(
          "correct-input",
          "wrong-input"
        );
      });

      function checkTypedClassification() {
        if (!input.value.trim()) return false;

        const isCorrect =
          norm(input.value) === norm(input.dataset.answer);

        markText(input, isCorrect);
        playEffectAndResume(
          isCorrect ? correctSound : wrongSound
        );

        return isCorrect;
      }

      input.addEventListener(
        "change",
        checkTypedClassification
      );

      input.addEventListener("keydown", event => {
        if (event.key !== "Enter") return;

        event.preventDefault();

        const isCorrect =
          checkTypedClassification();

        if (isCorrect) {
          const inputs = [
            ...document.querySelectorAll(
              "#classificationList .text-answer"
            )
          ];

          const nextInput =
            inputs[inputs.indexOf(input) + 1];

          if (nextInput) {
            nextInput.focus();
          }
        }
      });
    });
}

renderActivity2();

checkTopic2.onclick = () => {
  let correctCount = 0;
  let totalCount = 0;

  document
    .querySelectorAll("#classificationList .text-answer")
    .forEach(input => {
      totalCount++;

      const isCorrect =
        norm(input.value) === norm(input.dataset.answer);

      markText(input, isCorrect);

      if (isCorrect) {
        correctCount++;
      }
    });

  const allCorrect = correctCount === totalCount;

  topic2Status.textContent = allCorrect
    ? "Perfect! All answers are correct."
    : `${correctCount} of ${totalCount} answers are correct.`;

  topic2Status.style.color =
    allCorrect ? "#16852e" : "#a92727";

  if(typeof window.saveActivityScore==="function"){
    window.saveActivityScore("activity2",correctCount,totalCount);
  }

  playEffectAndResume(
    allCorrect ? winSound : wrongSound
  );
};

resetTopic2.onclick = () => {
  play(clickSound);
  topic2Status.textContent = "";

  renderActivity2();
};

/* TOPIC 3: ACTIVITY 3 */
const given = [
  ["Cash", 42300, "assets"],
  ["Accounts Receivable", 18450, "assets"],
  ["Photography Supplies", 11200, "assets"],
  ["Prepaid Insurance", 5000, "assets"],
  ["Office Equipment", 19850, "assets"],
  ["Service Vehicle", 85000, "assets"],
  ["Accounts Payable", 72650, "liabilities"],
  ["Loan Payable", 52902, "liabilities"],
  ["Photo Mo KO, Capital", 116298, "capital"]
];

const accountAnswerMap = new Map(
  given.map(([name, amount, category]) => [
    norm(name),
    { name, amount, category }
  ])
);

given.forEach(([name, amount]) => {
  const item = document.createElement("div");
  item.className = "given-item";
  item.innerHTML = `
    <span>${name}</span>
    <span>PHP ${amount.toLocaleString("en-US")}</span>
  `;
  givenGrid.appendChild(item);
});

function addFlexibleRow(container, category) {
  const row = document.createElement("div");
  row.className = "bs-row editable-bs-row";
  row.dataset.category = category;

  row.innerHTML = `
    <input
      class="account-input"
      data-category="${category}"
      placeholder="Type account name"
      autocomplete="off"
    >
    <label class="money-field">
      <b>PHP</b>
      <input
        class="amount-input"
        data-category="${category}"
        inputmode="numeric"
        placeholder="0"
      >
    </label>
  `;

  container.appendChild(row);
}

/*
  Any valid account may be entered in any row of its proper section.
  The order does not matter.
*/
for (let i = 0; i < 6; i++) addFlexibleRow(assetRows, "assets");
for (let i = 0; i < 2; i++) addFlexibleRow(liabilityRows, "liabilities");
addFlexibleRow(capitalRows, "capital");

function clean(value) {
  const digits = String(value).replace(/[^\d]/g, "");
  return digits ? Number(digits) : null;
}

function format(input) {
  const number = clean(input.value);
  input.value = number === null
    ? ""
    : number.toLocaleString("en-US");
}

function markMoney(input, isCorrect) {
  const box = input.closest(".money-field");
  box.classList.remove("correct-input", "wrong-input");
  box.classList.add(
    isCorrect ? "correct-input" : "wrong-input"
  );
}

function markAccount(input, isCorrect) {
  input.classList.remove("correct-input", "wrong-input");
  input.classList.add(
    isCorrect ? "correct-input" : "wrong-input"
  );
}

function getRowAnswer(row) {
  const accountInput = row.querySelector(".account-input");
  const typedName = norm(accountInput.value);
  return accountAnswerMap.get(typedName) || null;
}

function isDuplicateAccount(input) {
  const typedName = norm(input.value);

  if (!typedName) return false;

  return [...document.querySelectorAll(".account-input")]
    .filter(other => other !== input)
    .some(other => norm(other.value) === typedName);
}

function checkAccountInput(input) {
  const row = input.closest(".editable-bs-row");
  const answer = getRowAnswer(row);

  const isCorrect = Boolean(
    answer &&
    answer.category === row.dataset.category &&
    !isDuplicateAccount(input)
  );

  markAccount(input, isCorrect);
  return isCorrect;
}

function checkAmountInput(input) {
  const row = input.closest(".editable-bs-row");

  /*
    Total fields do not belong to an editable account row.
    They keep their fixed data-answer.
  */
  if (!row) {
    const isCorrect =
      clean(input.value) === Number(input.dataset.answer);

    markMoney(input, isCorrect);
    return isCorrect;
  }

  const answer = getRowAnswer(row);
  const accountInput = row.querySelector(".account-input");

  const isCorrect = Boolean(
    answer &&
    answer.category === row.dataset.category &&
    !isDuplicateAccount(accountInput) &&
    clean(input.value) === answer.amount
  );

  markMoney(input, isCorrect);
  return isCorrect;
}

document.querySelectorAll(".account-input").forEach(input => {
  input.addEventListener("input", () => {
    input.classList.remove("correct-input", "wrong-input");

    const row = input.closest(".editable-bs-row");
    const amountInput = row.querySelector(".amount-input");
    amountInput.closest(".money-field")
      .classList.remove("correct-input", "wrong-input");
  });

  function checkAccountNow() {
    if (!input.value.trim()) return false;

    const isCorrect = checkAccountInput(input);
    playEffectAndResume(
      isCorrect ? correctSound : wrongSound
    );
    return isCorrect;
  }

  input.addEventListener("blur", checkAccountNow);

  input.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;
    event.preventDefault();

    const isCorrect = checkAccountNow();

    /* Kapag tama ang account, diretso sa amount ng parehong row. */
    if (isCorrect) {
      const row = input.closest(".editable-bs-row");
      row.querySelector(".amount-input").focus();
    }
  });
});

document.querySelectorAll(".amount-input").forEach(input => {
  input.addEventListener("input", () => {
    input.value = input.value.replace(/[^\d]/g, "");
    input.closest(".money-field")
      .classList.remove("correct-input", "wrong-input");
  });

  input.addEventListener("focus", () => {
    input.value = input.value.replace(/,/g, "");
  });

  function checkAmountNow() {
    format(input);
    if (!input.value) return false;

    const isCorrect = checkAmountInput(input);
    playEffectAndResume(
      isCorrect ? correctSound : wrongSound
    );
    return isCorrect;
  }

  input.addEventListener("blur", checkAmountNow);

  input.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;
    event.preventDefault();

    const isCorrect = checkAmountNow();

    if (isCorrect) {
      const allRows = [...document.querySelectorAll(".editable-bs-row")];
      const currentRow = input.closest(".editable-bs-row");

      if (currentRow) {
        const nextRow = allRows[allRows.indexOf(currentRow) + 1];
        if (nextRow) {
          nextRow.querySelector(".account-input").focus();
          return;
        }
      }

      /* Kapag totals na, lilipat sa susunod na amount field. */
      const allAmounts = [...document.querySelectorAll(".amount-input")];
      const nextAmount = allAmounts[allAmounts.indexOf(input) + 1];
      if (nextAmount) nextAmount.focus();
    }
  });
});

checkTopic3.onclick = () => {
  let correctCount = 0;
  let totalCount = 0;

  document.querySelectorAll(".account-input").forEach(input => {
    totalCount++;
    if (checkAccountInput(input)) correctCount++;
  });

  document.querySelectorAll(".amount-input").forEach(input => {
    totalCount++;
    format(input);
    if (checkAmountInput(input)) correctCount++;
  });

  const allCorrect = correctCount === totalCount;

  topic3Status.textContent = allCorrect
    ? "Perfect! Correct ang accounts, amounts, at totals kahit iba-iba ang pagkakasunod."
    : `${correctCount} of ${totalCount} answers are correct.`;

  topic3Status.style.color =
    allCorrect ? "#16852e" : "#a92727";

  if(typeof window.saveActivityScore==="function"){
    window.saveActivityScore("activity3",correctCount,totalCount);
  }

  if (allCorrect) {
    stopBackgroundMusic();
    play(winSound);
  } else {
    playEffectAndResume(wrongSound);
  }
};

resetTopic3.onclick = () => {
  document
    .querySelectorAll(".account-input, .amount-input")
    .forEach(input => {
      input.value = "";
      input.classList.remove(
        "correct-input",
        "wrong-input"
      );

      const moneyBox = input.closest(".money-field");
      if (moneyBox) {
        moneyBox.classList.remove(
          "correct-input",
          "wrong-input"
        );
      }
    });

  topic3Status.textContent = "";
};

updateProgress();
