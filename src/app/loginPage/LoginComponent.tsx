// src/app/loginPage/page.tsx

import { Box, Button, TextField, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import React from "react";
import { useDispatch } from "react-redux";
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { setAuthToken } from "common/axios";
import { login } from "common/lib/features/auth/authSlice";
import { toast } from 'react-toastify';
import { clientLoginApi } from "common/data/api";
import { useAppSelector } from "common/lib/store";

export default function LoginPage() {
const dispatch = useDispatch();
const router = useRouter();
const cliendId = useAppSelector((state) => state.common.clientId) || 'MEIL-5345';  
  const formik = useFormik({
    initialValues: {
      username: '',
      password: '',
    },
    validationSchema: Yup.object({
      username: Yup.string().required('Username is required'),
      password: Yup.string().required('Password is required'),
    }),
    onSubmit: async (values) => {
      try{
        const response = await clientLoginApi({userId:values.username, userPassword:values.password});
        if(response.accessToken){
          setAuthToken(response.accessToken);
          dispatch(login());
          router.push(`/fuel?&cliendId=${cliendId}`);
        }else {
          toast.error('Invalid username or password');
        }
      }catch(err:any){
        console.log(err);
        toast.error(err.message);
      }
    },
  });
  
  return (
    <Box sx={{display:'felx', justifyContent:'center', alignItems:'center'}}>
      <Box
        sx={{
          position: "absolute",
          width: "60%",
          height: "65%",
          borderRadius: "30% 70% 70% 30% / 30% 30% 70% 70%",
          background: "rgba(255, 255, 255, 0.05)",
          backdropFilter: "blur(10px)",
          zIndex: 1,
        }}
      />

      {/* Login Form */}
      <Box
        sx={{
          position: "relative",
          zIndex: 2,
          width: { xs: "100%", md: "400px" },
          bgcolor: "rgba(255, 255, 255, 0.1)",
          borderRadius: "20px",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          backdropFilter: "blur(15px)",
          p: 4,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          color: "#fff",
        }}
      >
        <Typography variant="h4" mb={3}>
          Log In
        </Typography>
        <form onSubmit={formik.handleSubmit}>
        <TextField
            fullWidth
            id="username"
            name="username"
            // label="Username"
            variant="outlined"
            placeholder="User Name"
            margin="normal"
            sx={{
              mb: 2,
              input: { color: "#fff" },
              "& .MuiOutlinedInput-root": {
                "& fieldset": { borderColor: "rgba(255, 255, 255, 0.3)" },
                "&:hover fieldset": { borderColor: "#fff" },
              },
            }}
            value={formik.values.username}
            onChange={formik.handleChange}
            error={formik.touched.username && Boolean(formik.errors.username)}
            helperText={formik.touched.username && formik.errors.username}
          />
        <TextField
            fullWidth
            id="password"
            name="password"
            variant="outlined"
            type="password"
            margin="normal"
            value={formik.values.password}
            placeholder="Password"
            sx={{
              mb: 2,
              input: { color: "#fff" },
              "& .MuiOutlinedInput-root": {
                "& fieldset": { borderColor: "rgba(255, 255, 255, 0.3)" },
                "&:hover fieldset": { borderColor: "#fff" },
              },
            }}
            onChange={formik.handleChange}
            error={formik.touched.password && Boolean(formik.errors.password)}
            helperText={formik.touched.password && formik.errors.password}
          />
        <Button
          variant="contained"
          fullWidth
          type="submit"
          sx={{
            mt: 1,
            bgcolor: "#00c6ff",
            background: "linear-gradient(45deg, #00c6ff, #0072ff)",
            color: "#fff",
            borderRadius: "20px",
            boxShadow: "0 4px 15px rgba(0, 198, 255, 0.4)",
          }}
        >
          Log In
        </Button>
        </form>
      </Box>
    </Box>
  );
}
