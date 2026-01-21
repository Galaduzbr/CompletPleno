// maindashboard.js

document.addEventListener("DOMContentLoaded", function () {
  Chart.defaults.color = "#cfcfcf";
  Chart.defaults.borderColor = "rgba(255,255,255,0.1)";
  Chart.defaults.font.family = "'Inter', sans-serif";

  // === Gráfico 1: Desempenho do SLA (Circular) ===
  const ctxSLA = document.getElementById("slaChart").getContext("2d");
  new Chart(ctxSLA, {
    type: "doughnut",
    data: {
      labels: ["Cumprido", "Não Cumprido"],
      datasets: [
        {
          data: [92, 8],
          backgroundColor: ["#9b59b6", "#3b2c45"],
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "70%",
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: "#bbb" }
        },
        title: {
          display: true,
          text: "Desempenho do SLA",
          color: "#aaa",
          font: { size: 16 }
        }
      },
      animation: {
        animateRotate: true,
        duration: 1000,
        easing: "easeOutCubic"
      }
    }
  });

  // === Gráfico 2: Tickets por Agente (Pizza) ===
  const ctxTickets = document.getElementById("ticketsChart").getContext("2d");
  new Chart(ctxTickets, {
    type: "pie",
    data: {
      labels: ["João", "Maria", "Carlos", "Ana", "Fernanda"],
      datasets: [
        {
          data: [45, 38, 50, 42, 55],
          backgroundColor: [
            "#3498db",
            "#9b59b6",
            "#2ecc71",
            "#e67e22",
            "#e74c3c"
          ],
          borderWidth: 1
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: "#bbb" }
        },
        title: {
          display: true,
          text: "Tickets por Agente",
          color: "#aaa",
          font: { size: 16 }
        }
      },
      animation: {
        animateScale: true,
        duration: 1000,
        easing: "easeOutBack"
      }
    }
  });
});

