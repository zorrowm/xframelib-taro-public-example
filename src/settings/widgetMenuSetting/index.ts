import type { IWidgetMenu } from '@/models/appConfig';
import { globFilterObjects } from '@/utils/configModules';



const components = require.context('./modules',false,/\.ts$/);
const menuCofig: Array<IWidgetMenu> = globFilterObjects<IWidgetMenu>(components, true);
export default menuCofig;
