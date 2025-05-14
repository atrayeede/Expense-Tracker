document.addEventListener("DOMContentLoaded", () => {
    const balance = document.getElementById("balance");
    const money_plus = document.getElementById("money_plus");
    const money_minus = document.getElementById("money_minus");
    const list = document.getElementById("list");
    const form = document.getElementById("form");
    const text = document.getElementById("text");
    const incomeText = document.getElementById("incomeText");
    const expenseText = document.getElementById("expenseText");
    const dateInput = document.getElementById("date");
    const filterCategory = document.getElementById("filterCategory");
    const expenseChart = document.getElementById("expenseChart").getContext("2d");

    let transactions = JSON.parse(localStorage.getItem("transactions")) || [];


    let myChart = new Chart(expenseChart, {
        type: "bar",
        data: {
            labels: [],
            datasets: [
                {
                    label: "Income",
                    backgroundColor: "#7FFFD4",
                    data: []
                },
                {
                    label: "Expenses",
                    backgroundColor: "008B8B",
                    data: []
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });


    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const transactionName = text.value.trim();
        const incomeValue = incomeText.value ? parseFloat(incomeText.value) : 0;
        const expenseValue = expenseText.value ? parseFloat(expenseText.value) : 0;
        const transactionDate = dateInput.value;

        if (!transactionName || (!incomeValue && !expenseValue) || !transactionDate) {
            alert("Please fill out all fields correctly.");
            return;
        }

        let newTransactions = [];

        if (incomeValue) {
            newTransactions.push({
                id: generateID(),
                text: transactionName,
                amount: incomeValue,
                date: transactionDate,
                type: "income"
            });
        }

        if (expenseValue) {
            newTransactions.push({
                id: generateID(),
                text: transactionName,
                amount: -Math.abs(expenseValue),
                date: transactionDate,
                type: "expense"
            });
        }

        transactions.push(...newTransactions);

        updateLocalStorage();
        updateUI();
        form.reset();
    });


    function generateID() {
        return Math.floor(Math.random() * 1000000);
    }


    function updateUI() {
        list.innerHTML = "";
        const filter = filterCategory.value;
        const filteredTransactions = filterTransactions(filter);


        filteredTransactions.forEach((transaction) => addTransactionToDOM(transaction));


        updateSummary(filteredTransactions);


        updateChart(filteredTransactions);
    }


    function filterTransactions(filter) {
        const today = new Date();
        return transactions.filter((transaction) => {
            const transactionDate = new Date(transaction.date);
            switch (filter) {
                case "daily":
                    return transactionDate.toDateString() === today.toDateString();
                case "weekly":
                    const startOfWeek = new Date(today);
                    startOfWeek.setDate(today.getDate() - today.getDay());
                    return transactionDate >= startOfWeek;
                case "monthly":
                    return transactionDate.getMonth() === new Date().getMonth() &&
                        transactionDate.getFullYear() === new Date().getFullYear();
                case "yearly":
                    return transactionDate.getFullYear() === new Date().getFullYear();
                default:
                    return true;
            }
        });
    }


    function addTransactionToDOM(transaction) {
        const sign = transaction.amount > 0 ? "+" : "-";
        const item = document.createElement("li");
        item.classList.add(transaction.amount > 0 ? "plus" : "minus");

        item.innerHTML = `
            ${transaction.text} <span>${sign}$${Math.abs(transaction.amount)}</span>
            <span class="transaction-date">${transaction.date}</span>
            <button class="delete-btn" onclick="removeTransaction(${transaction.id})">x</button>
        `;

        list.appendChild(item);
    }


    function updateSummary(transactions) {
        const amounts = transactions.map((transaction) => transaction.amount);
        const total = amounts.reduce((acc, item) => acc + item, 0).toFixed(2);
        const income = amounts.filter((amount) => amount > 0).reduce((acc, amount) => acc + amount, 0).toFixed(2);
        const expense = (amounts.filter((amount) => amount < 0).reduce((acc, amount) => acc + amount, 0) * -1).toFixed(2);

        balance.innerText = `$${total}`;
        money_plus.innerText = `+$${income}`;
        money_minus.innerText = `-$${expense}`;
    }


    function updateChart(filteredTransactions) {
        const groupedTransactions = filteredTransactions.reduce((acc, transaction) => {
            acc[transaction.date] = acc[transaction.date] || { income: 0, expense: 0 };
            if (transaction.amount > 0) {
                acc[transaction.date].income += transaction.amount;
            } else {
                acc[transaction.date].expense += Math.abs(transaction.amount);
            }
            return acc;
        }, {});

        const labels = Object.keys(groupedTransactions).sort();
        const incomeData = labels.map((date) => groupedTransactions[date].income);
        const expenseData = labels.map((date) => groupedTransactions[date].expense);

        myChart.data.labels = labels;
        myChart.data.datasets[0].data = incomeData;
        myChart.data.datasets[1].data = expenseData;
        myChart.update();
    }


    window.removeTransaction = function (id) {
        transactions = transactions.filter((transaction) => transaction.id !== id);
        updateLocalStorage();
        updateUI();
    };


    function updateLocalStorage() {
        localStorage.setItem("transactions", JSON.stringify(transactions));
    }


    filterCategory.addEventListener("change", updateUI);


    updateUI();
});
