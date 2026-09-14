# Rules Specific to Appium (Mobile Automation)

> Applicable when automating mobile applications with Java and Appium.

## 1. Locator Priority Order

Use platform-specific native locator strategy (iOS / Android) instead of web equivalent:

1. `accessibility id` — Cross-platform, most stable
2. `resource-id` (Android) — Native Android attribute
3. `id` — ID chung
4. `iOS predicate string` (iOS) — Fast, iOS-specific
5. `iOS class chain` (iOS) — iOS structured query
6. `xpath` — Last choice (slowest)

Correct example:
```java
// Accessibility id — Cross-platform, always prioritize
driver.findElement(AppiumBy.accessibilityId("login_button"));

// Android — resource-id
driver.findElement(AppiumBy.id("com.application.xyz:id/login_button"));

// iOS — Predicate String (nhanh)
driver.findElement(AppiumBy.iOSNsPredicateString("label == 'Login'"));

// iOS — Class Chain
driver.findElement(AppiumBy.iOSClassChain(
    "**/XCUIElementTypeButton[`label == 'Login'`]"
));
```

## 2. STRICTLY PROHIBITED

- Absolutely position-based XPath — any small layout change will fail:
  ```java
  // STRICTLY PROHIBITED:
  driver.findElement(By.xpath(
      "//android.widget.FrameLayout[1]/android.widget.LinearLayout[2]/android.widget.Button[1]"
  ));
  ```
- Query off-screen elements without scrolling first
- Interact with disabled elements without checking state
- Hardcode animation timeout

## 3. Wait Strategy

**STRICTLY PROHIBITED:**
- `Thread.sleep()` — Under no circumstances

**USE:**
- Explicit Waits with `WebDriverWait`:
  ```java
  WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(15));

  // Wait for element to display
  wait.until(ExpectedConditions.visibilityOfElementLocated(
      AppiumBy.accessibilityId("welcome_text")
  ));

  // Wait for element to be clickable
  wait.until(ExpectedConditions.elementToBeClickable(
      AppiumBy.accessibilityId("submit_button")
  ));
  ```

- Handle scrolling to element:
  ```java
  // Android — UiScrollable
  driver.findElement(AppiumBy.androidUIAutomator(
      "new UiScrollable(new UiSelector().scrollable(true))" +
      ".scrollIntoView(new UiSelector().text(\"Submit\"))"
  ));
  ```

## 4. Test Structure (TestNG)

```java
public class LoginMobileTest extends BaseTest {

    @BeforeMethod
    public void setUp() {
        // Initialize driver, capabilities...
    }

    @Test(groups = {"mobile", "regression"})
    public void testLoginSuccess() {
        // Arrange
        LoginScreen loginScreen = new LoginScreen(driver);
        String email = DataGenerator.generateEmail("loginMobile");

        // Act
        loginScreen.login(email, "ValidPass@123");

        // Assert
        HomeScreen homeScreen = new HomeScreen(driver);
        Assert.assertTrue(homeScreen.isWelcomeDisplayed(),
            "Home screen must be displayed after logging in");
    }
}
```

Note:
- Mobile uses **Screen Objects** (equivalent to Page Objects) — suffix `Screen`
- For example: `LoginScreen.java`, `HomeScreen.java`, `SettingsScreen.java`

## 5. Mobile Testing Specialties

- **Screen rotation:** Test both portrait and landscape if the app supports:
  ```java
  driver.rotate(ScreenOrientation.LANDSCAPE);
  ```
- **Background/Foreground:** Test the app when switching to the background and then back:
  ```java
  driver.runAppInBackground(Duration.ofSeconds(5));
  ```
- **Push Notification:** Verify notification with Appium notification listener
- **Permission Dialog:** Handle permission dialog (camera, location...):
  ```java
  // Android — Auto-grant permissions in capabilities
  capabilities.setCapability("autoGrantPermissions", true);
  ```
