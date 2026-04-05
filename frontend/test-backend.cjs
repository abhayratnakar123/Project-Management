const axios = require('axios');
axios.defaults.withCredentials = true;

(async () => {
  try {
    const email = 'test' + Date.now() + '@test.com';
    const reg = await axios.post('http://localhost:5000/api/auth/register', { name: 'Test', email, password: 'password' });
    const cookie = reg.headers['set-cookie'].join('; ');
    
    const proj = await axios.post('http://localhost:5000/api/projects', { name: 'P1', description: 'desc' }, { headers: { Cookie: cookie } });
    const pId = proj.data.data.project._id;
    
    const bA = await axios.post('http://localhost:5000/api/projects/' + pId + '/boards', { name: 'Board A' }, { headers: { Cookie: cookie } });
    const bAId = bA.data.data.board._id;
    
    const tA = await axios.post('http://localhost:5000/api/boards/' + bAId + '/tasks', { title: 'Task A', status: 'todo' }, { headers: { Cookie: cookie } });
    const tAId = tA.data.data.task._id;
    
    const bB = await axios.post('http://localhost:5000/api/projects/' + pId + '/boards', { name: 'Board B' }, { headers: { Cookie: cookie } });
    const bBId = bB.data.data.board._id;
    
    const tasksA = await axios.get('http://localhost:5000/api/boards/' + bAId + '/tasks', { headers: { Cookie: cookie } });
    console.log('Board A Tasks:', tasksA.data.data.tasks.length);
    const tasksB = await axios.get('http://localhost:5000/api/boards/' + bBId + '/tasks', { headers: { Cookie: cookie } });
    console.log('Board B Tasks:', tasksB.data.data.tasks.length);

    const patch = await axios.patch('http://localhost:5000/api/tasks/' + tAId, { status: 'done' }, { headers: { Cookie: cookie } });
    console.log('Patch response:', JSON.stringify(patch.data.data.task, null, 2));

  } catch (e) {
    if(e.response) {
      console.error(e.response.data);
    } else {
      console.error(e);
    }
  }
})();
