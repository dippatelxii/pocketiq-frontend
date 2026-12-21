import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { AuthService } from './core/services/auth.service';
import { OnboardingOverview } from './features/onboarding/models/onboarding.models';

const overview = (onboardingCompleted: boolean): OnboardingOverview => ({
  status: { onboardingCompleted, onboardingCompletedAt: null, missingRequirements: {} },
  profile: null,
  fundingSources: [],
  bankAccounts: [],
  recurringExpenses: [],
  upcomingPayments: [],
});

describe('App routes', () => {
  let http: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  function signIn() {
    const user = { userId: 1, firstName: 'Priya', lastName: 'Sharma', email: 'p@example.test' };
    TestBed.inject(AuthService).login({ email: user.email, password: 'pâté' }).subscribe();
    http.expectOne(`${environment.apiUrl}/auth/login`).flush({ ...user, message: '' });
  }

  async function open(url: string, respond: (http: HttpTestingController) => void) {
    const harness = await RouterTestingHarness.create();
    const opened = harness.navigateByUrl(url);
    await vi.waitFor(() => respond(http));
    await opened;
  }

  it.each(['/', '/dashboard', '/onboarding', '/onboarding/review', '/unknown'])(
    'sends signed-out visitors from %s to login',
    async (url) => {
      const harness = await RouterTestingHarness.create();
      await harness.navigateByUrl(url);
      expect(router.url).toBe('/login');
    },
  );

  it('does not let a student skip onboarding by opening the dashboard', async () => {
    signIn();
    await open('/dashboard', () => {
      const request = http.expectOne(`${environment.apiUrl}/onboarding`);
      // "p@example.test:pâté" in UTF-8, which is how the backend reads it
      expect(request.request.headers.get('Authorization')).toBe(
        'Basic cEBleGFtcGxlLnRlc3Q6cMOidMOp',
      );
      request.flush(overview(false));
    });
    expect(router.url).toBe('/onboarding/profile');
  });

  it('sends completed students from onboarding to the dashboard', async () => {
    signIn();
    await open('/onboarding', () =>
      http.expectOne(`${environment.apiUrl}/onboarding`).flush(overview(true)),
    );
    expect(router.url).toBe('/dashboard');
  });

  it('signs out and returns to login when the backend rejects the session', async () => {
    signIn();
    await open('/dashboard', () =>
      http
        .expectOne(`${environment.apiUrl}/onboarding`)
        .flush(null, { status: 401, statusText: 'Unauthorized' }),
    );
    await vi.waitFor(() => expect(router.url).toBe('/login?reason=expired'));
    expect(TestBed.inject(AuthService).user()).toBeNull();
  });

  it('offers a retry when the saved data cannot be loaded', async () => {
    signIn();
    await open('/onboarding', () =>
      http.expectOne(`${environment.apiUrl}/onboarding`).error(new ProgressEvent('error')),
    );
    expect(router.url).toBe('/connection-error?from=%2Fonboarding');
  });
});
