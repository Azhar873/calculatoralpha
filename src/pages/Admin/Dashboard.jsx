import React, { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { getAdminCalculators } from '../../services/adminApi';
import { calculatorComponentOptions } from '../../components/calculators/calculatorComponentRegistry';

const Dashboard = () => {
    const [stats, setStats] = useState({
        total_calculators: 0,
        active_calculators: 0,
        inactive_calculators: 0,
        not_configured_calculators: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const calculators = await getAdminCalculators();
                const configuredComponentKeys = new Set(
                    calculators
                        .map(
                            (calculator) =>
                                calculator.component_key || calculator.slug,
                        )
                        .filter(Boolean),
                );
                const notConfiguredCount = calculatorComponentOptions.filter(
                    (option) => !configuredComponentKeys.has(option.key),
                ).length;
                const activeCount = calculators.filter(
                    (calculator) => Number(calculator.is_active) === 1,
                ).length;
                const inactiveCount = calculators.length - activeCount;

                setStats({
                    total_calculators: calculators.length + notConfiguredCount,
                    active_calculators: activeCount,
                    inactive_calculators: inactiveCount,
                    not_configured_calculators: notConfiguredCount,
                });
            } catch (error) {
                console.error("Failed to load stats", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) {
        return (
            <div
                style={{
                padding: "2rem",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "60vh",
                }}
            >
                <style>{`
                .page-view-loader {
                    width: 50px;
                    aspect-ratio: 1;
                    display: grid;
                    border: 4px solid #1e1b4b;
                    border-radius: 50%;
                    border-color: #fff #1e1b4b;
                    animation: l16 1s infinite linear;
                }
                .page-view-loader::before,
                .page-view-loader::after {
                    content: "";
                    grid-area: 1/1;
                    margin: 2px;
                    border: inherit;
                    border-radius: 50%;
                }
                .page-view-loader::before {
                    border-color: #5844E7 #1e1b4b;
                    animation: inherit;
                    animation-duration: 0.5s;
                    animation-direction: reverse;
                }
                .page-view-loader::after {
                    margin: 8px;
                }
                @keyframes l16 {
                    100% {
                    transform: rotate(1turn);
                    }
                }
                `}</style>
                <div className="page-view-loader" aria-label="Loading" />
                <p style={{ marginTop: "1rem", color: "#1e1b4b" }}>Loading page...</p>
            </div>
        );
    }

    return (
        <div>
            <h1 className="admin-page-title">Dashboard</h1>
            
            <div className="dashboard-stats">
                <div className="stat-card">
                    <div className="stat-icon"><Building2 size={24} /></div>
                    <div className="stat-info">
                        <h3>Total Calculators</h3>
                        <p>{stats.total_calculators}</p>
                    </div>
                </div>
                
                <div className="stat-card">
                    <div className="stat-icon"><Building2 size={24} /></div>
                    <div className="stat-info">
                        <h3>Active Calculators</h3>
                        <p>{stats.active_calculators}</p>
                    </div>
                </div>
                
                <div className="stat-card">
                    <div className="stat-icon"><Building2 size={24} /></div>
                    <div className="stat-info">
                        <h3>Draft / Inactive</h3>
                        <p>{stats.inactive_calculators}</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon"><Building2 size={24} /></div>
                    <div className="stat-info">
                        <h3>Not Configured</h3>
                        <p>{stats.not_configured_calculators}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
