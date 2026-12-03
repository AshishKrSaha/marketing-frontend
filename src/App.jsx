import { Route, Routes } from 'react-router-dom';
import { Layout, NotFound } from './components/Layout.jsx';
import { RequireAuth } from './components/ui.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import ProductPage from './pages/ProductPage.jsx';
import RequestDesign from './pages/RequestDesign.jsx';
import { Journal, PostPage } from './pages/Journal.jsx';
import { ProjectPage, Software } from './pages/Software.jsx';
import { Advertise, RoomSharing, YouTube } from './pages/StudioPages.jsx';
import Meetings from './pages/Meetings.jsx';
import { Login, Register } from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Basket from './pages/Basket.jsx';
import CallRoom from './pages/CallRoom.jsx';
import AdminLayout from './admin/AdminLayout.jsx';
import ResourceManager from './admin/ResourceManager.jsx';
import { RESOURCES } from './admin/resources.jsx';
import { EnquiryInbox, OrdersAdmin } from './admin/Inbox.jsx';
import MeetingsAdmin from './admin/MeetingsAdmin.jsx';
import { RoomSharingAdmin, SettingsAdmin, YouTubeAdmin } from './admin/SettingsAdmin.jsx';
import { Overview, UsersAdmin } from './admin/Overview.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="crafts" element={<Shop key="crafts" section="crafts" />} />
        <Route path="clothes" element={<Shop key="clothes" section="clothes" />} />
        <Route path="products/:slug" element={<ProductPage />} />
        <Route path="request-design" element={<RequestDesign />} />
        <Route path="journal" element={<Journal />} />
        <Route path="journal/:slug" element={<PostPage />} />
        <Route path="software" element={<Software />} />
        <Route path="software/projects/:slug" element={<ProjectPage />} />
        <Route path="youtube" element={<YouTube />} />
        <Route path="advertise" element={<Advertise />} />
        <Route path="meetings" element={<Meetings />} />
        <Route path="room-sharing" element={<RoomSharing />} />
        <Route path="basket" element={<Basket />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Full-screen call, for customers and admins */}
      <Route path="call/:id" element={<RequireAuth><CallRoom /></RequireAuth>} />

      {/* Admin: not linked for regular users; renders "not found" unless signed in as admin. */}
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<Overview />} />
        <Route path="products" element={<ResourceManager key="products" config={RESOURCES.products} />} />
        <Route path="designs" element={<ResourceManager key="designs" config={RESOURCES.designs} />} />
        <Route path="categories" element={<ResourceManager key="categories" config={RESOURCES.categories} />} />
        <Route path="posts" element={<ResourceManager key="posts" config={RESOURCES.posts} />} />
        <Route path="services" element={<ResourceManager key="services" config={RESOURCES.services} />} />
        <Route path="projects" element={<ResourceManager key="projects" config={RESOURCES.projects} />} />
        <Route path="orders" element={<OrdersAdmin />} />
        <Route
          path="design-requests"
          element={<EnquiryInbox key="design" type="design" title="Design requests" lede="Custom craft and clothing requests from customers." />}
        />
        <Route
          path="quotes"
          element={<EnquiryInbox key="quote" type="quote" title="Quote requests" lede="Software project enquiries." />}
        />
        <Route
          path="advertising"
          element={<EnquiryInbox key="advertising" type="advertising" title="Advertising requests" lede="Apps and businesses asking to be featured." />}
        />
        <Route
          path="messages"
          element={<EnquiryInbox key="contact" type="contact" title="Messages" lede="General messages from the site." />}
        />
        <Route path="meetings" element={<MeetingsAdmin />} />
        <Route path="youtube" element={<YouTubeAdmin />} />
        <Route path="room-sharing" element={<RoomSharingAdmin />} />
        <Route path="users" element={<UsersAdmin />} />
        <Route path="settings" element={<SettingsAdmin />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
