(function () {
  "use strict";
  const SC = window.StyleConst;

  function openVariablesModal() {
    SC.state.variables = SC.state.variables || {};

    const bodyHtml = `
      <div id="variables-list" class="variables-list"></div>
      <div class="variables-actions">
        <button type="button" class="btn-secondary" id="add-variable">+ Добавить переменную</button>
        <button type="button" class="btn-primary" id="close-variables">Готово</button>
      </div>
    `;
    SC.ui.openModal({ title: "Переменные", bodyHtml });

    const root = document.getElementById("modal-root");
    const listEl = root.querySelector("#variables-list");
    const addBtn = root.querySelector("#add-variable");
    const closeBtn = root.querySelector("#close-variables");

    function validateVariableName(newName, oldName) {
      if (!newName) return "Имя переменной не может быть пустым";
      if (!/^[a-z][a-z0-9-]*$/.test(newName)) return "Только строчная латиница, цифры и дефис; начинать с буквы";
      if (newName !== oldName && Object.prototype.hasOwnProperty.call(SC.state.variables, newName)) {
        return "Переменная с таким именем уже существует";
      }
      return null;
    }

    function renderList() {
      listEl.innerHTML = "";
      const names = Object.keys(SC.state.variables);
      if (names.length === 0) {
        listEl.innerHTML = `<div class="empty">Переменных пока нет</div>`;
        return;
      }
      names.forEach((name) => {
        const row = document.createElement("div");
        row.className = "variable-row";

        const nameInput = document.createElement("input");
        nameInput.type = "text";
        nameInput.className = "variable-name";
        nameInput.value = name;
        nameInput.dataset.oldName = name;

        const valueInput = document.createElement("input");
        valueInput.type = "text";
        valueInput.className = "variable-value";
        valueInput.value = SC.state.variables[name].value || "";
        valueInput.placeholder = "#4f8cff";
        // A5: автокомплит переменных и в поле значения переменной
        if (SC.controls && SC.controls.attachVarAutocomplete) {
          SC.controls.attachVarAutocomplete(valueInput);
        }

        const moreBtn = document.createElement("button");
        moreBtn.type = "button";
        moreBtn.className = "btn-more";
        moreBtn.textContent = "…";
        moreBtn.title = "Открыть редактор значений";

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn-remove";
        removeBtn.textContent = "×";
        removeBtn.title = "Удалить";

        nameInput.addEventListener("input", () => {
          const err = validateVariableName(nameInput.value.trim(), nameInput.dataset.oldName);
          if (err) {
            nameInput.classList.add("invalid");
            nameInput.title = err;
          } else {
            nameInput.classList.remove("invalid");
            nameInput.removeAttribute("title");
          }
        });

        nameInput.addEventListener("change", () => {
          const newName = nameInput.value.trim();
          const oldName = nameInput.dataset.oldName;
          if (newName === oldName) {
            nameInput.classList.remove("invalid");
            nameInput.removeAttribute("title");
            return;
          }
          const err = validateVariableName(newName, oldName);
          if (err) {
            if (SC.ui && SC.ui.showToast) SC.ui.showToast(err, "error");
            nameInput.value = oldName;
            nameInput.classList.remove("invalid");
            nameInput.removeAttribute("title");
            return;
          }
          nameInput.classList.remove("invalid");
          nameInput.removeAttribute("title");
          SC.state.variables[newName] = SC.state.variables[oldName];
          delete SC.state.variables[oldName];
          nameInput.dataset.oldName = newName;
          if (SC.notifyChange) SC.notifyChange();
        });

        valueInput.addEventListener("input", () => {
          SC.state.variables[nameInput.dataset.oldName] = { value: valueInput.value };
          if (SC.notifyChange) SC.notifyChange();
        });

        moreBtn.addEventListener("click", () => {
          SC.valueModal.open({
            initialValue: valueInput.value,
            onApply: (val) => {
              valueInput.value = val;
              SC.state.variables[nameInput.dataset.oldName] = { value: val };
              if (SC.notifyChange) SC.notifyChange();
            },
            onClose: () => openVariablesModal()
          });
        });

        removeBtn.addEventListener("click", () => {
          delete SC.state.variables[nameInput.dataset.oldName];
          renderList();
          if (SC.notifyChange) SC.notifyChange();
        });

        row.appendChild(nameInput);
        row.appendChild(valueInput);
        row.appendChild(moreBtn);
        row.appendChild(removeBtn);
        listEl.appendChild(row);
      });
    }

    addBtn.addEventListener("click", () => {
      let i = 1;
      while (SC.state.variables[`color${i}`]) i++;
      SC.state.variables[`color${i}`] = { value: "#4f8cff" };
      renderList();
      if (SC.notifyChange) SC.notifyChange();
    });

    closeBtn.addEventListener("click", () => SC.ui.closeModal());
    renderList();
  }

  SC.variables = { open: openVariablesModal };
})();