/*
 * @Author: Huang Wensong
 * @Date: 2025-08-30 14:42:21
 * @LastEditors: Huang Wensong
 * @LastEditTime: 2025-08-30 20:19:25
 * @FilePath: \rn-stu-app\index.ts
 * @Description:
 */
import { registerRootComponent } from "expo";

import App from "./App";

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
