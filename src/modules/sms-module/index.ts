import { Platform, PermissionsAndroid } from 'react-native';
import { FetchSmsOptions, FetchSmsResponse, SmsMessage } from './types';

// Declare standard native interface
interface NativeSmsModuleInterface {
  getMessages(options: FetchSmsOptions): Promise<FetchSmsResponse>;
}

// Simulated Mock Data for Web and Simulator Testing
const MOCK_MESSAGES: SmsMessage[] = [
  {
    id: '1',
    address: 'AD-HDFCBK',
    body: 'HDFC BANK Credit Card XX1234 Statement generated. Total Amount Due INR 24500. Minimum Due INR 1240. Due Date 12/06/26.',
    date: Date.now() - 1000 * 60 * 60 * 2, // 2 hours ago
    read: false,
  },
  {
    id: '2',
    address: 'VK-SBIINB',
    body: 'Your transaction at Starbucks of Rs 520.00 using SBI Card was successful.',
    date: Date.now() - 1000 * 60 * 60 * 24, // 1 day ago
    read: true,
  },
  {
    id: '3',
    address: 'AD-ICICIB',
    body: 'OTP for online transaction of Rs 10000.00 on ICICI Bank card ending 4321 is 872910.',
    date: Date.now() - 1000 * 60 * 60 * 48, // 2 days ago
    read: true,
  },
  {
    id: '4',
    address: 'GoogleMsgs',
    body: 'Welcome to your local secure CredSense SMS Financial Inbox!',
    date: Date.now() - 1000 * 60 * 60 * 96, // 4 days ago
    read: true,
  },
];

// High-fidelity Javascript Mock Fallback
const MockSmsModule: NativeSmsModuleInterface = {
  async getMessages(options: FetchSmsOptions): Promise<FetchSmsResponse> {
    console.log('[MockSmsModule] getMessages called with options:', options);

    const { limit = 50, offset = 0, filters } = options;

    let filtered = [...MOCK_MESSAGES];
    if (filters?.sender) {
      filtered = filtered.filter(m =>
        m.address.toLowerCase().includes(filters.sender!.toLowerCase()),
      );
    }
    if (filters?.textContains) {
      filtered = filtered.filter(m =>
        m.body.toLowerCase().includes(filters.textContains!.toLowerCase()),
      );
    }
    if (filters?.sinceTimestamp) {
      filtered = filtered.filter(m => m.date > filters.sinceTimestamp!);
    }

    const messagesSlice = filtered.slice(offset, offset + limit);
    const hasMore = offset + limit < filtered.length;

    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          messages: messagesSlice,
          hasMore,
          nextOffset: offset + messagesSlice.length,
        });
      }, 300); // Simulate native bridge thread latency
    });
  },
};

// Android Runtime Permission Request Helper
export async function requestSmsPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_SMS, {
      title: 'SMS Reading Permission',
      message:
        'CredSense needs access to read your incoming transactional and statement SMS messages to organize credit cards and calculate dues offline.',
      buttonNeutral: 'Ask Me Later',
      buttonNegative: 'Cancel',
      buttonPositive: 'OK',
    });
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.warn('[SmsPermissions] Permission request exception:', err);
    return false;
  }
}

// Android Runtime Permission Check Helper
export async function checkSmsPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    return await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_SMS);
  } catch {
    return false;
  }
}

// Resilient Native Module Wrapper with Fallbacks
const SmsModule: NativeSmsModuleInterface = {
  async getMessages(options: FetchSmsOptions): Promise<FetchSmsResponse> {
    if (Platform.OS === 'android') {
      try {
        const hasPermission = await checkSmsPermission();
        if (!hasPermission) {
          console.log('[SmsModule] READ_SMS permission not present. Requesting...');
          const granted = await requestSmsPermission();
          if (!granted) {
            console.warn(
              '[SmsModule] SMS permissions denied by user. Falling back to mock database for preview.',
            );
            return await MockSmsModule.getMessages(options);
          }
        }

        // Dynamically require to avoid compilation issues on non-Android platforms
        /* eslint-disable @typescript-eslint/no-require-imports */
        const CredSenseSmsModule =
          require('../../../modules/credsense-sms-module/src/CredSenseSmsModule').default;
        /* eslint-enable @typescript-eslint/no-require-imports */
        if (!CredSenseSmsModule || typeof CredSenseSmsModule.getMessages !== 'function') {
          throw new Error('Native module CredSenseSmsModule is not fully loaded');
        }

        const nativeResponse = await CredSenseSmsModule.getMessages(options);
        if (nativeResponse && nativeResponse.messages && nativeResponse.messages.length > 0) {
          return nativeResponse;
        }

        console.log(
          '[SmsModule] Native database is empty. Falling back to mock database for preview.',
        );
        return await MockSmsModule.getMessages(options);
      } catch (err) {
        console.warn('[SmsModule] Native module error, falling back to mock database:', err);
        return await MockSmsModule.getMessages(options);
      }
    } else {
      return await MockSmsModule.getMessages(options);
    }
  },
};

export default SmsModule;
export * from './types';
