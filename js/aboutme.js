document.addEventListener('DOMContentLoaded', function() {
    
    const tabLinks = document.querySelectorAll('.tab-link');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabLinks.forEach(link => {
        link.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            tabLinks.forEach(tab => tab.classList.remove('active'));
            this.classList.add('active');
            tabPanes.forEach(pane => {
                pane.classList.remove('active');
            });
            document.getElementById(targetId).classList.add('active');
        });
    });
});