const input = document.getElementById('autocomplete');
const autocompleteWrap = document.getElementById('autocompleteResult');
const reposWrap = document.getElementById('reposList');

const debounce = (fn, debounceTime) => {
    let timer;

    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => {
            fn.apply(this, args);
        }, debounceTime);
    }
};

async function searchRepos(query) {

    if (!query.trim()) {
        autocompleteWrap.style.display = 'none';
        return;
    }

    const response = await fetch(`https://api.github.com/search/repositories?q=${query}&per_page=5`);
    const data = await response.json();
    const repos = data.items;

    const reposInfo = repos.map(repo => ({
        name: repo.name,
        owner: repo.owner.login,
        stars: repo.stargazers_count,
    }));

    ShowResults(reposInfo);
}

// fn

function ShowResults(reposInfo) {
    autocompleteWrap.innerHTML = '';

    reposInfo.forEach(repo => {
        const newCard = document.createElement('div');
        newCard.classList.add('repo-option');
        newCard.textContent = repo.name;
        newCard.dataset.repo = JSON.stringify(repo);
        autocompleteWrap.appendChild(newCard);
    })

    if (reposInfo.length > 0) {
        autocompleteWrap.style.display = 'block';
    }
}

function createRepoCard(repo) {
    const card = document.createElement('div');
    card.classList.add('repo-card');

    card.insertAdjacentHTML('beforeend', `
    <div class="repo-info">
            <div class="repo-name">Name: ${repo.name}</div>
            <div class="repo-owner">Owner: ${repo.owner}</div>
            <div class="repo-stars">Stars: ${repo.stars}</div>
    </div>
    <button class="delete-btn">×</button>
    `);
    card.querySelector('.delete-btn').addEventListener('click', () => {
        card.remove();
    });

    reposWrap.appendChild(card);
}

// listeners

input.addEventListener('input', debounce((event) => {
    searchRepos(event.target.value);
}, 400));

autocompleteWrap.addEventListener('click', (event) => {
    const repoOption = event.target.closest('.repo-option');
    if (!repoOption) return;
    const repoData = JSON.parse(repoOption.dataset.repo);

    createRepoCard(repoData);
    input.value = '';

    autocompleteWrap.style.display = 'none';
    autocompleteWrap.innerHTML  = '';
});


