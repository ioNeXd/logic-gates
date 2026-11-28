import { mount } from 'svelte';
import App from './ui/App.svelte';

const target = document.getElementById('app');

if (!target) {
  throw new Error('Target root element #app not found');
}

const app = mount(App, { target });

export default app;
