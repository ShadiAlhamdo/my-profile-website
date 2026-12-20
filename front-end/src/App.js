import './App.css';
import { BrowserRouter , Routes, Route ,Navigate } from 'react-router-dom';
import Portfolio, {PortfolioProvider,PortfolioHeader,PortfolioFooter,PublicProjectDetails,publicLogin,publicRegistration} from './portfolio/Portfolio';

import AdminDashboard from "./pages/Admin/AdminDashboard"
import Register from './pages/forms/register';
import Login from './pages/forms/login';
import CreateProject from './pages/creat-project/createProject'
import ProjectDetails from './pages/project-details/projectDetails';
// Css Styles

import "animate.css/animate.compat.css"

import UsersTabel from './pages/Admin/UsersTabel';
import ProjectTabel from './pages/Admin/ProjectTabel';
import CategoriesTabel from './pages/Admin/CategoriesTabel';
import MessagesTabel from './pages/Admin/MessagesTabel,';
import CvFileTabel from './pages/Admin/CvFileTabel';
import ForgotPassword from './pages/forms/ForgotPassword';
import ResetPassword from './pages/forms/ResetPassword';
import NotFound from './pages/not-found/NotFound';
import { useSelector } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import VerifyEmail from './pages/verifyEmail/verifyEmail';



function App() {
  const {user} = useSelector(state => state.auth)
  return (
    <PortfolioProvider><BrowserRouter>
      <ToastContainer theme='colored' position='top-center'/>
        <PortfolioHeader/>
        <Routes>
          <Route path="/" element={<Portfolio/>}/>
          <Route path="/admin" element={user?.isAdmin ?<AdminDashboard/>:<Navigate to={"/admin/login"} replace/>}/>
          <Route path="/admin/users-tabel" element={user?.isAdmin ?<UsersTabel/>:<Navigate to={"/admin/login"} replace/>}/>
          <Route path="/admin/projects-tabel" element={user?.isAdmin ?<ProjectTabel/>:<Navigate to={"/admin/login"} replace/>}/>
          <Route path='/admin/categories-tabel' element={user?.isAdmin ?<CategoriesTabel/>:<Navigate to={"/admin/login"} replace/>}/>
          <Route path='/admin/messages-tabel' element={user?.isAdmin ?<MessagesTabel/>:<Navigate to={"/admin/login"} replace/>}/>
          <Route path='/admin/cv-tabel' element={user?.isAdmin ?<CvFileTabel/>:<Navigate to={"/admin/login"} replace/>}/>
          <Route path="/admin/create-project" element={user?.isAdmin ?<CreateProject/>:<Navigate to={"/admin/login"} replace/>}/>
          <Route path="/project-details/:id" element={user?.isAdmin ? <ProjectDetails/> : <PublicProjectDetails/>}/>
          <Route path="/admin/login" element={user?.isAdmin ? <Navigate to="/admin" replace/> : <Login/>}/>
          <Route path="/login" element={publicLogin && !user ? <Login/> : <Navigate to="/" replace/>}/>
          <Route path="/register" element={publicRegistration && !user ?<Register/>:<Navigate to={"/"}/>}/>
          <Route path="/users/:userId/verify/:token" element={!user ?<VerifyEmail/>:<Navigate to={"/"}/>}/>
          <Route path="/forgot-password" element={<ForgotPassword/>}/>
          <Route path="/reset-password/:userId/:token" element={<ResetPassword/>}/>
          <Route path="/projects" element={<Navigate to="/#projects" replace/>}/>
          <Route path="/categories" element={<Navigate to="/#projects" replace/>}/>
          <Route path="*" element={<NotFound/>}/>

        </Routes>

      
        <PortfolioFooter/>
    </BrowserRouter></PortfolioProvider>
  );
}

export default App;
