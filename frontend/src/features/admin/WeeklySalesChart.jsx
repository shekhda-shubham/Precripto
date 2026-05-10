// import React, { useEffect, useRef } from 'react';
// import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title, PieController } from 'chart.js';
// import { Pie } from 'react-chartjs-2';

// // Registering necessary components for Pie chart, including PieController
// ChartJS.register(ArcElement, Tooltip, Legend, Title, PieController);

// const WeeklySalesChart = () => {
//   const chartRef = useRef(null); // Store the chart reference
//   const chartInstanceRef = useRef(null); // Track the chart instance to prevent reuse errors

//   const chartData = {
//     labels: ['Summer Fruits', 'Winter Fruits', 'Monsoon Fruits', 'Root Vegetables', 'Green Vegetables'],
//     datasets: [
//       {
//         label: 'Sales Distribution',
//         data: [20, 15, 10, 25, 30], // Sample data
//         backgroundColor: [
//           'rgba(255, 159, 64, 0.6)',  // Summer Fruits
//           'rgba(75, 192, 192, 0.6)',  // Winter Fruits
//           'rgba(153, 102, 255, 0.6)', // Monsoon Fruits
//           'rgba(54, 162, 235, 0.6)',  // Root Vegetables
//           'rgba(255, 99, 132, 0.6)',  // Green Vegetables
//         ],
//         borderColor: [
//           'rgba(255, 159, 64, 1)',
//           'rgba(75, 192, 192, 1)',
//           'rgba(153, 102, 255, 1)',
//           'rgba(54, 162, 235, 1)',
//           'rgba(255, 99, 132, 1)',
//         ],
//         borderWidth: 1,
//       },
//     ],
//   };

//   useEffect(() => {
//     // If a chart instance already exists, destroy it before creating a new one
//     if (chartInstanceRef.current) {
//       chartInstanceRef.current.destroy();
//     }

//     const chartInstance = new ChartJS(chartRef.current, {
//       type: 'pie', // Type of the chart
//       data: chartData,
//       options: {
//         responsive: true,
//         plugins: {
//           tooltip: {
//             callbacks: {
//               label: (tooltipItem) => {
//                 return `${tooltipItem.label}: ${tooltipItem.raw} units`;
//               },
//             },
//           },
//         },
//       },
//     });

//     // Store the created chart instance in the ref
//     chartInstanceRef.current = chartInstance;

//     // Cleanup function to destroy the chart when the component unmounts
//     return () => {
//       if (chartInstanceRef.current) {
//         chartInstanceRef.current.destroy();
//       }
//     };
//   }, [chartData]); // Re-run this effect only when chartData changes

//   return (
//     <div style={{ textAlign: 'center', margin: '20px' }}>
//       {/* Pie Chart Title */}
//       <h5 style={{ marginBottom: '10px', fontSize: '14px' }}>Weekly Sales Distribution</h5>
      
//       {/* Pie Chart with 50px by 50px size */}
//       <canvas ref={chartRef} width={10} height={10}></canvas> {/* Pie Chart Size Adjusted */}
//     </div>
//   );
// };

// export default WeeklySalesChart;
