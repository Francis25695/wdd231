import { setupFrame } from './frame.js';

setupFrame();

const subVillageSelect = document.querySelector('#subvillage');
const householdSelect = document.querySelector('#household');
const dobInput = document.querySelector('#dob');
const pwdBox = document.querySelector('#flag-pwd');
const disabilityField = document.querySelector('#disability-field');
const disabilitySelect = document.querySelector('#disability');
const loadError = document.querySelector('#load-error');
const localStatus = document.querySelector('#local-status');
const clearButton = document.querySelector('#clear-local');

// hidden field: the time the form was loaded
document.querySelector('#timestamp').value = new Date().toISOString();

// a person can not be born in the future
dobInput.max = new Date().toISOString().slice(0, 10);

// show the disability type only when the box is ticked
pwdBox.addEventListener('change', () => {
    disabilityField.hidden = !pwdBox.checked;
    disabilitySelect.disabled = !pwdBox.checked;
});

// get a json file from the data folder
async function getJSON(file) {
    const response = await fetch('data/' + file);
    if (!response.ok) {
        throw new Error('Could not load ' + file);
    }
    return await response.json();
}

// add one option to a select list
function addOption(select, value, text) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = text;
    select.appendChild(option);
}

async function loadLists() {
    try {
        const cell = await getJSON('cell.json');
        const householdData = await getJSON('households.json');
        const residentData = await getJSON('residents.json');

        // sub-village list
        subVillageSelect.innerHTML = '<option value="" selected disabled>Select a sub-village</option>';
        cell.villages.forEach((village) => {
            village.subVillages.forEach((name) => {
                addOption(subVillageSelect, name, name);
            });
        });

        // household list (shows the name of the head of each household)
        householdData.households.forEach((household) => {
            const head = residentData.residents.find((resident) => resident.id === household.headId);
            let headName = 'Unknown';
            if (head) {
                headName = head.name;
            }
            addOption(householdSelect, household.id, headName + ' household - ' + household.subVillage);
        });

        // choosing a household also sets its sub-village
        householdSelect.addEventListener('change', () => {
            const chosen = householdData.households.find((household) => household.id === householdSelect.value);
            if (chosen) {
                subVillageSelect.value = chosen.subVillage;
            }
        });
    } catch (error) {
        console.log('Could not load the lists', error);
        subVillageSelect.innerHTML = '<option value="">Could not load</option>';
        loadError.hidden = false;
    }
}

// how many residents were added in this browser
function showLocalStatus() {
    const saved = JSON.parse(localStorage.getItem('ivms-residents')) || [];

    if (saved.length === 0) {
        localStatus.textContent = 'No records added in this browser yet.';
        clearButton.hidden = true;
    } else {
        localStatus.textContent = saved.length + ' record(s) added in this browser.';
        clearButton.hidden = false;
    }
}

clearButton.addEventListener('click', () => {
    localStorage.removeItem('ivms-residents');
    showLocalStatus();
});

loadLists();
showLocalStatus();