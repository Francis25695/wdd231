import { setupFrame } from './frame.js';

setupFrame();

// work out a person's age from the date of birth
function getAge(dob) {
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDifference = today.getMonth() - birth.getMonth();

    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birth.getDate())) {
        age = age - 1;
    }
    return age;
}

// get a json file from the data folder
async function getJSON(file) {
    const response = await fetch('data/' + file);
    if (!response.ok) {
        throw new Error('Could not load ' + file);
    }
    return await response.json();
}

async function loadDashboard() {
    try {
        const cell = await getJSON('cell.json');
        const leaderData = await getJSON('leaders.json');
        const householdData = await getJSON('households.json');
        const residentData = await getJSON('residents.json');

        const leaders = leaderData.leaders;
        const households = householdData.households;

        // residents added with the register form are saved in local storage
        const savedResidents = JSON.parse(localStorage.getItem('ivms-residents')) || [];
        const residents = residentData.residents.concat(savedResidents);

        showTotals(cell, leaders, households, residents);
        showGroups(residents);
        showVillages(cell, leaders, households, residents);
        showAttention(households, residents);
        showLeaders(leaders);
    } catch (error) {
        console.log('Could not load the data', error);
        document.querySelector('#load-error').hidden = false;
    }
}

function showTotals(cell, leaders, households, residents) {
    // reduce adds up the number of sub-villages in every village
    const subVillageCount = cell.villages.reduce((total, village) => total + village.subVillages.length, 0);

    document.querySelector('#totals').innerHTML = `
        <li><span class="big">${residents.length}</span> Residents</li>
        <li><span class="big">${households.length}</span> Households</li>
        <li><span class="big">${subVillageCount}</span> Sub-villages</li>
        <li><span class="big">${leaders.length}</span> Leaders</li>
    `;
}

function showGroups(residents) {
    // filter makes a new list with only the people in each group
    const groups = [
        { key: 'child', label: 'Children', list: residents.filter(r => getAge(r.dob) < 18) },
        { key: 'youth', label: 'Youth (18-30)', list: residents.filter(r => getAge(r.dob) >= 18 && getAge(r.dob) <= 30) },
        { key: 'woman', label: 'Women', list: residents.filter(r => r.sex === 'F' && getAge(r.dob) >= 18) },
        { key: 'man', label: 'Men', list: residents.filter(r => r.sex === 'M' && getAge(r.dob) >= 18) },
        { key: 'elderly', label: 'Elderly (60+)', list: residents.filter(r => getAge(r.dob) >= 60) },
        { key: 'pwd', label: 'Persons with disabilities', list: residents.filter(r => r.flags.includes('pwd')) },
        { key: 'orphan', label: 'Orphans', list: residents.filter(r => r.flags.includes('orphan')) },
        { key: 'widow', label: 'Widows', list: residents.filter(r => r.flags.includes('widow')) }
    ];

    let html = '';
    groups.forEach(group => {
        html += `
            <li>
                <a href="directory.html?group=${group.key}">
                    <span class="big">${group.list.length}</span>
                    ${group.label}
                </a>
            </li>`;
    });
    document.querySelector('#groups').innerHTML = html;
}

function showVillages(cell, leaders, households, residents) {
    let html = '';

    cell.villages.forEach(village => {
        html += `<article class="village"><h3>${village.name} village</h3>`;

        village.subVillages.forEach(subVillage => {
            const houses = households.filter(h => h.subVillage === subVillage);
            const people = residents.filter(r => r.subVillage === subVillage);
            const chief = leaders.find(l => l.area === subVillage);

            let chiefName = 'Not assigned';
            if (chief) {
                chiefName = chief.name;
            }

            html += `
                <p>
                    <strong>${subVillage}</strong><br>
                    ${houses.length} households, ${people.length} residents<br>
                    Village chief: ${chiefName}
                </p>`;
        });

        html += '</article>';
    });

    document.querySelector('#villages').innerHTML = html;
}

function showAttention(households, residents) {
    let html = '';

    households.forEach(household => {
        const problems = [];

        if (household.latrine === false) {
            problems.push('No latrine');
        }
        if (household.water === 'Unprotected well') {
            problems.push('Unprotected water source');
        }

        if (problems.length > 0) {
            const head = residents.find(r => r.id === household.headId);
            html += `
                <li>
                    <a href="directory.html?household=${household.id}">
                        <strong>${head.name} household</strong><br>
                        ${household.subVillage}<br>
                        ${problems.join(', ')}
                    </a>
                </li>`;
        }
    });

    if (html === '') {
        html = '<li>No households need attention right now.</li>';
    }
    document.querySelector('#attention').innerHTML = html;
}

function showLeaders(leaders) {
    let html = '';

    leaders.forEach(leader => {
        let cardClass = 'leader';
        if (leader.title === 'LC I Chairperson') {
            cardClass = 'leader featured';
        }

        html += `
            <li class="${cardClass}">
                <h3>${leader.name}</h3>
                <p>${leader.title}</p>
                <p>${leader.area}</p>
                <p><a href="tel:${leader.phone.replaceAll(' ', '')}">${leader.phone}</a></p>
            </li>`;
    });

    document.querySelector('#leaders').innerHTML = html;
}

loadDashboard();