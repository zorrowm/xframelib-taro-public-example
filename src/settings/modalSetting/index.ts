import { globFilterObjects } from '@/utils/configModules';
import type { IModalConfig } from '@/models/appConfig';



/**
 * modal窗体配置项
 */
const components = require.context('./modules',false,/\.ts$/);
const modalsConfig: Array<IModalConfig> = globFilterObjects<IModalConfig>(components, false);
export default modalsConfig;
