import { NativeModule, requireNativeModule } from 'expo';
import { FetchSmsOptions, FetchSmsResponse } from './CredSenseSmsModule.types';

declare class CredSenseSmsModule extends NativeModule {
  getMessages(options: FetchSmsOptions): Promise<FetchSmsResponse>;
}

export default requireNativeModule<CredSenseSmsModule>('CredSenseSmsModule');
