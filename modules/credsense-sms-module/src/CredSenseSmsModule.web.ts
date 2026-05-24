import { registerWebModule, NativeModule } from 'expo';

// CredSenseSmsModule is not available on the web platform.
class CredSenseSmsModule extends NativeModule<{}> {}

export default registerWebModule(CredSenseSmsModule, 'CredSenseSmsModule');
