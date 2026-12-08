
import './App.css';
import Home from './components/pages/Home';
import { BrowserRouter as Router,Routes,Route } from 'react-router-dom';
import {ErrorBoundary} from 'react-error-boundary'
import { Provider } from 'react-redux';



// Import Pages
import store from './store/store';
import AddProduct from './components/pages/AddProduct';
import Register from './components/pages/Register';
import Login from './components/pages/Login';
import CheckOut from './components/pages/CheckOut';
function App() {
  return (
    <ErrorBoundary fallback={<h1>Sorry Some error Occured Please Try Later </h1>}>
    <Provider store={store} >
    <Router>
      <Routes >
      <Route path='/' element={<Home/>} ></Route>  
      <Route path='/add-product' element={<AddProduct/>}></Route>
      <Route path='/signup' element={<Register/>}></Route>
      <Route path='/login' element={<Login /> }> </Route>
      <Route path='/checkout' element={<CheckOut/>}></Route>
      </Routes>


    </Router>
    </Provider>
    </ErrorBoundary>
  );
}

export default App;
