import { useState } from 'react';

// Main App component: This is the top-level component that controls the entire page.
// It manages whether the login or registration view is currently active.
function App() {
  // STATE MANAGEMENT
  // 'isLoginView' is a boolean state variable. true = show login form, false = show register form.
  // 'setIsLoginView' is the function used to update this state.
  const [isLoginView, setIsLoginView] = useState(false);

  // This function toggles the view between the login and registration forms.
  const toggleView = () => {
    setIsLoginView(prev => !prev); // Flips the boolean value of isLoginView
  };
  
  // IMAGE PATHS
  // Paths to images in the 'public' folder are defined here. This is a simple and reliable way to handle static assets.
  const loginImage = '/img/leopard.jpg';
  const signupImage = '/img/elephant.jpg';

  // JSX STRUCTURE: Defines what is rendered to the screen.
  return (
    // The main container, using Flexbox for layout on medium screens (md) and larger.
    <div className="font-sans md:flex w-screen h-screen">
      
      {/* 1. DESKTOP IMAGE HALF */}
      {/* This div is hidden on small screens (mobile) and displayed as a block on medium screens and up. */}
      <div className="hidden md:block md:w-1/2 relative">
          {/* The two images are layered on top of each other. */}
          {/* CSS opacity and transitions are used to smoothly fade between them based on the 'isLoginView' state. */}
          <img className={`object-cover w-full h-full transition-opacity duration-500 ${isLoginView ? 'opacity-100' : 'opacity-0'}`} src={loginImage} alt="Leopard walking on a dirt path" />
          <img className={`object-cover w-full h-full absolute top-0 left-0 transition-opacity duration-500 ${!isLoginView ? 'opacity-100' : 'opacity-0'}`} src={signupImage} alt="Elephant in a safari setting" />
          {/* A subtle gradient overlay is added for visual depth on the desktop images. */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
      </div>
      
      {/* 2. FORM HALF */}
      {/* This div takes the full screen on mobile and half the screen on desktop. */}
      <div 
        className="w-full h-full md:w-1/2 flex items-center justify-center p-8 relative overflow-hidden bg-cover bg-center"
        // On mobile, the background image is set directly here.
        style={{ backgroundImage: `url(${isLoginView ? loginImage : signupImage})` }}
      >
        {/* MOBILE OVERLAY: A semi-transparent white layer with a blur effect is applied to make text readable on mobile. */}
        {/* On desktop, it becomes a solid, light-gray background. */}
        <div className="absolute inset-0 bg-white/80 backdrop-blur-md md:bg-gray-50 md:backdrop-blur-none"></div>
        
        {/* SLIDING ANIMATION CONTAINER */}
        <div className="relative w-full max-w-md h-full flex items-center overflow-hidden">
            {/* The two form components are placed side-by-side and CSS transform is used to slide them into view. */}
            <div 
                className={`w-full flex-shrink-0 transition-transform duration-500 ease-in-out`}
                style={{ transform: isLoginView ? 'translateX(-100%)' : 'translateX(0%)' }}
            >
                <div className="w-full flex flex-col justify-center">
                    <RegisterForm onToggleView={toggleView} />
                </div>
            </div>
            <div 
                className={`w-full flex-shrink-0 absolute top-0 left-0 h-full transition-transform duration-500 ease-in-out`}
                style={{ transform: isLoginView ? 'translateX(0%)' : 'translateX(100%)' }}
            >
                 <div className="w-full h-full flex flex-col justify-center">
                    <LoginForm onToggleView={toggleView} />
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}

// RegisterForm component: Handles the user registration UI and logic.
function RegisterForm({ onToggleView }) {
  // STATE for form inputs.
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // STATE for UI control (password visibility, loading indicators, messages).
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // FORM SUBMISSION HANDLER.
  const handleSubmit = async (event) => {
    event.preventDefault(); // Prevents the default browser form submission.
    setIsLoading(true); // Shows loading state on the button.
    setMessage(''); // Clears previous messages.
    setError('');

    // Basic client-side validation.
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setIsLoading(false);
      return;
    }

    // API CALL to the Laravel backend.
    try {
      const fullName = `${firstName.trim()} ${lastName.trim()}`;
      const response = await fetch('http://127.0.0.1:8000/api/register', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new URLSearchParams({ // 'URLSearchParams' is a standard way to send form data.
          'full_name': fullName,
          'email': email,
          'password': password,
        })
      });

      const data = await response.json(); // The JSON response from the server is parsed.

      if (!response.ok) { // Checks if the server responded with an error status (e.g., 422 for validation error).
        throw new Error(data.message || 'Registration failed.');
      }

      // Handles a successful response.
      setMessage('Registration successful! Please login to continue.');
      // The form fields are cleared.
      setFirstName('');
      setLastName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');

    } catch (err) {
      // Handles errors (e.g., network error, server error).
      setError(err.message);
    } finally {
      // This block runs regardless of success or failure.
      setIsLoading(false); // Hides the loading state on the button.
    }
  };

  // JSX for the registration form.
  return (
    <>
      <div className="flex items-center gap-3 mb-2">
        <i className="fa-solid fa-paw text-3xl text-gray-700"></i>
        <h1 className="text-4xl font-bold text-gray-800">LankaSafari</h1>
      </div>
      <h2 className="text-xl text-gray-600 mb-4">Welcome to the Family</h2>
      <p className="text-gray-500 mb-8">Start your journey with us today.</p>
      
      <form onSubmit={handleSubmit} className="w-full">
        <div className="flex flex-col sm:flex-row mb-4 gap-4">
          <div className="w-full sm:w-1/2">
            <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="first-name">First Name</label>
            <input id="first-name" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="appearance-none border rounded-md w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-green-500" required />
          </div>
          <div className="w-full sm:w-1/2">
            <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="last-name">Last Name</label>
            <input id="last-name" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} className="appearance-none border rounded-md w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-green-500" required />
          </div>
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="email-register">Email Address</label>
          <input id="email-register" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="appearance-none border rounded-md w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-green-500" required />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="password-register">Password</label>
          <div className="relative">
            <input id="password-register" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="appearance-none border rounded-md w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-green-500" required minLength="8" />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer" onClick={() => setShowPassword(!showPassword)}>
                <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-gray-500`}></i>
            </div>
          </div>
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="confirm-password">Repeat Password</label>
          <div className="relative">
            <input id="confirm-password" type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="appearance-none border rounded-md w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-green-500" required />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                <i className={`fa-solid ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'} text-gray-500`}></i>
            </div>
          </div>
        </div>
        <button type="submit" disabled={isLoading} className="w-full bg-[#527853] hover:bg-[#426143] text-white font-bold py-3 px-4 rounded-md focus:outline-none focus:shadow-outline disabled:bg-gray-400 transition-colors duration-300">
          {isLoading ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>
      {/* Success or error messages are conditionally rendered. */}
      {message && <p className="mt-4 text-center text-green-600">{message}</p>}
      {error && <p className="mt-4 text-center text-red-500">{error}</p>}
      <p className="text-center text-gray-600 text-sm mt-8">
        Already have an account? <button onClick={onToggleView} className="font-semibold text-[#527853] hover:underline">Login</button>
      </p>
    </>
  );
}

// LoginForm component: Handles the user login UI and logic.
function LoginForm({ onToggleView }) {
  // STATE for form inputs.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // STATE for UI control.
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // FORM SUBMISSION HANDLER.
  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setMessage('');
    setError('');

    // API CALL to the Laravel backend.
    try {
      const response = await fetch('http://127.0.0.1:8000/api/login', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new URLSearchParams({
          'email': email,
          'password': password,
        })
      });

      const data = await response.json();

      if (!response.ok) {
        // The specific error message from the backend is used if it exists.
        throw new Error(data.errors?.email?.[0] || 'Login failed. Please check your credentials.');
      }
      
      // Handles a successful response.
      console.log('Login successful:', data);
      setMessage(`Welcome back, ${data.user.full_name}!`);
      // In a real application, the API token would be saved for future requests.
      // For example: localStorage.setItem('authToken', data.access_token);
      
    } catch (err) {
      // Handles errors.
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // JSX for the login form.
  return (
    <>
      <div className="flex items-center gap-3 mb-2">
        <i className="fa-solid fa-paw text-3xl text-gray-700"></i>
        <h1 className="text-4xl font-bold text-gray-800">LankaSafari</h1>
      </div>
      <h2 className="text-xl text-gray-600 mb-4">Welcome Back</h2>
      <p className="text-gray-500 mb-8">Login to continue your adventure.</p>
      <form onSubmit={handleLoginSubmit} className="w-full">
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="email-login">Email Address</label>
          <input id="email-login" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="appearance-none border rounded-md w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-green-500" required />
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="password-login">Password</label>
          <div className="relative">
            <input id="password-login" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="appearance-none border rounded-md w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-green-500" required />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer" onClick={() => setShowPassword(!showPassword)}>
                <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-gray-500`}></i>
            </div>
          </div>
        </div>
        <button type="submit" disabled={isLoading} className="w-full bg-[#527853] hover:bg-[#426143] text-white font-bold py-3 px-4 rounded-md focus:outline-none focus:shadow-outline disabled:bg-gray-400 transition-colors duration-300">
          {isLoading ? 'Logging In...' : 'Login'}
        </button>
      </form>
      {/* Success or error messages are conditionally rendered. */}
      {message && <p className="mt-4 text-center text-green-600">{message}</p>}
      {error && <p className="mt-4 text-center text-red-500">{error}</p>}
      <p className="text-center text-gray-600 text-sm mt-8">
        Don't have an account? <button onClick={onToggleView} className="font-semibold text-[#527853] hover:underline">Sign Up</button>
      </p>
    </>
  );
}

export default App;

