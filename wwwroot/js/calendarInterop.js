window.CalendarInterop = (function () {
    let calendar = null;
    let dotNetRef = null;

    function mapBirthdaysToEvents(birthdays) {
        const today = new Date();
        return birthdays.map(b => {
            const orig = new Date(b.date);
            const thisYear = today.getFullYear();
            let evDate = new Date(thisYear, orig.getMonth(), orig.getDate());
            if (evDate < today) evDate = new Date(thisYear + 1, orig.getMonth(), orig.getDate());
            return {
                id: b.id,
                title: b.name,
                start: evDate.toISOString().substring(0, 10),
                extendedProps: { photo: b.photo || "", note: b.note || "", rawDate: b.date }
            };
        });
    }

    function init(dotNetObject, birthdays, elementId) {
        console.log("CalendarInterop.init called", birthdays, elementId);
        dotNetRef = dotNetObject;
        const elId = elementId || "fc-root";
        const container = document.getElementById(elId);
        if (!container) {
            console.error("Calendar container not found: #" + elId);
            return;
        }

        if (calendar) {
            calendar.destroy();
            calendar = null;
        }

        const events = mapBirthdaysToEvents(birthdays);

        calendar = new FullCalendar.Calendar(container, {
            initialView: 'dayGridMonth',
            headerToolbar: { left: 'prev,next today', center: 'title', right: 'dayGridMonth,listMonth' },
            events: events,
            dateClick: function (info) {
                if (dotNetRef) dotNetRef.invokeMethodAsync('OpenAddModal', info.dateStr);
            },
            eventClick: function (info) {
                const ev = info.event;
                const evObj = { id: ev.id, title: ev.title, start: ev.startStr, extendedProps: ev.extendedProps };
                if (dotNetRef) dotNetRef.invokeMethodAsync('OpenEditModal', JSON.stringify(evObj));
            },
            height: 'auto'
        });

        calendar.render();
    }

    function update(birthdays) {
        console.log("CalendarInterop.update called", birthdays);
        if (!calendar) return;
        const events = mapBirthdaysToEvents(birthdays);
        calendar.removeAllEvents();
        events.forEach(e => calendar.addEvent(e));
    }

    return { init: init, update: update };
})();
