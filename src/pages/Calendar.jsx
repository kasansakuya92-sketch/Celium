import React, { useState, useMemo } from 'react';
import Holidays from 'date-holidays';
import { useApp } from '../context/AppContext';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Calendar() {
    const { state } = useApp();
    const { projects, settings } = state;
    const [currentDate, setCurrentDate] = useState(new Date());

    const hd = useMemo(() => {
        const instance = new Holidays(settings.holidayCountry || 'ZA');
        return instance;
    }, [settings.holidayCountry]);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const calendarData = useMemo(() => {
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDow = firstDay.getDay(); // 0=Sun
        const daysInMonth = lastDay.getDate();

        // Get holidays for this month
        const holidays = hd.getHolidays(year).filter(h => {
            const d = new Date(h.date);
            return d.getMonth() === month;
        });
        const holidayMap = {};
        holidays.forEach(h => {
            const d = new Date(h.date).getDate();
            if (!holidayMap[d]) holidayMap[d] = [];
            holidayMap[d].push(h.name);
        });

        // Get all tasks with dates in this month
        const tasks = [];
        projects.forEach(p => {
            (p.tasks || []).forEach(t => {
                if (t.start && t.end) {
                    tasks.push({ ...t, projectShortId: p.shortId, projectName: p.name });
                }
            });
        });

        // Build cells
        const cells = [];

        // Previous month padding
        const prevMonthDays = new Date(year, month, 0).getDate();
        for (let i = startDow - 1; i >= 0; i--) {
            cells.push({ day: prevMonthDays - i, otherMonth: true, date: new Date(year, month - 1, prevMonthDays - i) });
        }

        // Current month
        for (let d = 1; d <= daysInMonth; d++) {
            const date = new Date(year, month, d);
            const dow = date.getDay();
            const isWeekend = dow === 0 || dow === 6;
            const isToday = isSameDay(date, new Date());
            const dayHolidays = holidayMap[d] || [];

            // Tasks active on this day
            const dayTasks = tasks.filter(t => {
                const start = new Date(t.start);
                const end = new Date(t.end);
                return date >= new Date(start.getFullYear(), start.getMonth(), start.getDate()) &&
                    date <= new Date(end.getFullYear(), end.getMonth(), end.getDate());
            });

            cells.push({
                day: d,
                date,
                otherMonth: false,
                isWeekend,
                isToday,
                holidays: dayHolidays,
                tasks: dayTasks
            });
        }

        // Next month padding
        const remaining = 7 - (cells.length % 7);
        if (remaining < 7) {
            for (let d = 1; d <= remaining; d++) {
                cells.push({ day: d, otherMonth: true, date: new Date(year, month + 1, d) });
            }
        }

        return cells;
    }, [year, month, projects, hd]);

    function isSameDay(a, b) {
        return a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
    }

    function prevMonth() {
        setCurrentDate(new Date(year, month - 1, 1));
    }
    function nextMonth() {
        setCurrentDate(new Date(year, month + 1, 1));
    }
    function goToday() {
        setCurrentDate(new Date());
    }

    const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const statusColors = {
        todo: 'rgba(100,116,139,0.5)',
        doing: 'rgba(59,130,246,0.5)',
        blocked: 'rgba(255,71,87,0.5)',
        review: 'rgba(168,85,247,0.5)',
        done: 'rgba(0,200,83,0.4)'
    };

    return (
        <div className="fade-in">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 className="page-title">Calendar</h1>
                    <p className="page-subtitle">Task schedule with holidays ({settings.holidayCountry || 'ZA'})</p>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                    <button className="command-btn" onClick={prevMonth} style={{ display: 'flex', alignItems: 'center' }}><ChevronLeft size={16} /></button>
                    <span style={{ fontWeight: 600, fontSize: '1rem', minWidth: 160, textAlign: 'center' }}>{monthName}</span>
                    <button className="command-btn" onClick={nextMonth} style={{ display: 'flex', alignItems: 'center' }}><ChevronRight size={16} /></button>
                    <button className="command-btn" onClick={goToday} style={{ marginLeft: 'var(--space-sm)' }}>Today</button>
                </div>
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', gap: 'var(--space-lg)', marginBottom: 'var(--space-md)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                <span>🔵 Today</span>
                <span style={{ color: 'var(--text-muted)' }}>■ Weekend</span>
                <span style={{ color: 'var(--accent-red)' }}>■ Holiday</span>
            </div>

            <div className="calendar-grid">
                {dayNames.map(d => (
                    <div key={d} className="calendar-header-cell">{d}</div>
                ))}
                {calendarData.map((cell, i) => {
                    let cls = 'calendar-cell';
                    if (cell.otherMonth) cls += ' other-month';
                    if (cell.isToday) cls += ' today';
                    if (cell.isWeekend && !cell.otherMonth) cls += ' weekend';
                    if ((cell.holidays || []).length > 0 && !cell.otherMonth) cls += ' holiday';

                    return (
                        <div key={i} className={cls}>
                            <div className="calendar-day-num">{cell.day}</div>
                            {(cell.holidays || []).map((h, hi) => (
                                <div key={hi} className="calendar-holiday-label" title={h}>{h}</div>
                            ))}
                            {(cell.tasks || []).slice(0, 2).map((t, ti) => (
                                <div key={ti} className="calendar-task-bar" style={{ background: statusColors[t.status] || statusColors.todo }} title={`${t.projectShortId}: ${t.name}`}>
                                    {t.projectShortId}-{t.name.substring(0, 15)}
                                </div>
                            ))}
                            {(cell.tasks || []).length > 2 && (
                                <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)', paddingLeft: 4 }}>+{cell.tasks.length - 2} more</div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
