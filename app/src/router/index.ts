import { createRouter, createWebHistory } from 'vue-router';

import Index from '../pages/IndexComponent.vue'
import Stats from '../pages/StatsComponent.vue'
import History from '../pages/HistoryComponent.vue'

const routes = [
    {
        path: '/',
        name: 'Index',
        component: Index
    },
    {
        path: '/stats',
        name: 'Stats',
        component: Stats
    },
    {
        path: '/history',
        name: 'History',
        component: History
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router;