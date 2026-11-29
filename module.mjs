import { appRoot } from '@prisma/composer';
import service from './src/service.mjs';

export default appRoot('icy-cobalt-kraken', ({ provision }) => {
  provision(service);
});
