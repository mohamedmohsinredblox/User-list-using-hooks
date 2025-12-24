import React, { useEffect, useMemo, useRef, useState } from 'react'
import uniqid from 'uniqid';

const Task = () => {
    const [list, setList] = useState([]);
    const [pageList, setPagelist] = useState([])
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [input, setInput] = useState("");
    const inputref = useRef(null);
    const [form, setForm] = useState(false)
    const [forminput, setForminput] = useState({
        name: '',
        email: '',
        body: ''
    })
    const [error, setError] = useState({})

    // filter the data based on search

    const filteredcommets = useMemo(() => {
        return pageList.filter((prev) => prev.name?.includes(input.toLowerCase().trim()) || prev.email?.includes(input.toLowerCase().trim()));
    }, [pageList, input])


    // set the input data
    const handleSearch = () => {
        let inputCurrent = inputref.current.value;
        setInput(inputCurrent);
    }

    // reset the input
    const handleReset = () => {
        inputref.current.value = ''
        setInput("")
    }



    // Api call and get user from localstorage
    useEffect(() => {
        async function fetchApi() {
            try {
                const apiCall = await fetch('https://jsonplaceholder.typicode.com/comments')
                const apiData = await apiCall.json();
                setList(apiData)
                let alldata = JSON.parse(localStorage.getItem("userdata")) || [];
                setList((prev) => [...alldata, ...prev])
                setLoading(false)
            }
            catch (err) {
                console.log("Error message: ", err);
            }
        }
        fetchApi()

    }, []);


    //pagination


    useEffect(() => {
        let filterPage = list.slice(page == 1 ? 0 : (page - 1) * 10, page * 10);
        setPagelist(filterPage)
        window.scrollTo({top: 0,behavior: 'smooth'})
    }, [page, list])


    //pagination button
    function handlePrev() {
        setPage(page - 1)
    }

    function handleNext() {
        setPage(page + 1)
    }

    //handle input changes

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForminput({ ...forminput, [name]: value })
    }

    //set localstorage

    const handleForm = (e) => {
        e.preventDefault();
        const newError = {}
        if (!forminput.name) {
            newError.name = "Name is required"
        }

        if (!forminput.email) {
            newError.email = "Email is required"
        }
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forminput.email)) {
            newError.email = "Email is not in format"
        }

        if (!forminput.body) {
            newError.body = "Body is required"
        }
        console.log("error:", Object.keys(newError).length);

        if (Object.keys(newError).length > 0) {
            setError(newError);
            return;
        }
        setError({})

        let formval = { ...forminput, id: uniqid() }
        console.log(formval);
        setList(prev => [formval, ...prev]);

        let existingUser = JSON.parse(localStorage.getItem("userdata")) || {}

        let updatedUser = [...existingUser, formval]

        localStorage.setItem("userdata", JSON.stringify(updatedUser))
        setForm(false)
    }

    return (
        <div>
            {form && <div className="form">
                <h2>Form</h2>
                <p className='back' onClick={() => setForm(!form)}>{`< Back`}</p>
                <form action="">
                    <label htmlFor="name">Name: </label>
                    <input type="text" id='name' name='name' className='name' onChange={handleChange} />
                    {error.name && <p className='error'>{error.name}</p>}
                    <label htmlFor="email">Email: </label>
                    <input type="email" id='email' name='email' className='email' onChange={handleChange} />
                    {error.email && <p className='error'>{error.email}</p>}
                    <label htmlFor="body">Body: </label>
                    <textarea rows={5} name='body' onChange={handleChange}></textarea>
                    {error.body && <p className='error'>{error.body}</p>}
                    <button className='form-btn' onClick={handleForm}>Submit</button>
                </form>
            </div>}
            <div className={form ? "page blur" : "page"}>
                <h1>List Data</h1>
                <div className="btn-search">
                    <input type="text" ref={inputref} id='search' placeholder='Search.........' />

                    <button onClick={handleSearch} className='search-btn'>Search</button>
                    <button onClick={handleReset} className='reset-btn'>Reset</button>
                    <button onClick={() => setForm(!form)} className='add-btn'>ADD</button>
                </div>

                {loading ? <p>Loading....</p> :
                    filteredcommets.map(listData => {
                        return <div className='list'>
                            <p><span>Id: </span>{listData.id}</p>
                            <p><span>Name: </span> {listData.name}</p>
                            <p><span>Email: </span>{listData.email}</p>
                            <p><span>Body: </span>{listData.body}</p>
                        </div>
                    })
                }
                <div className="btn-page">
                    <button onClick={handlePrev} disabled={page == 1}>Previous</button>
                    <button onClick={handleNext} disabled={page == list.length / 10}>Next</button>
                </div>
            </div>


        </div>
    )
}

export default Task
